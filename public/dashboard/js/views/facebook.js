// Facebook e Instagram: the business on Meta, run from its ERP
// (andrho-api /social/*; the suggestions come from /insights/facebook in
// the AndRho panel). The owner decides and approves here, on the phone;
// the staff works the same records in the ERP (Redes sociales). Tabs show
// only what the plan includes: En vivo needs the live_sale feature.
import {
  andrhoApi, esc, fmtMoney, fmtNum, fmtDate, tabStrip, wireTabs, setSubRoute, roleAtLeast, emptyState, hasFeature
} from '../core.js';

const apiMsg = (err) => (err.data && err.data.message) || err.message;

const STATE = {
  draft: ['Por publicar', 'status-proceso'],
  scheduled: ['Programada', 'status-sugerida'],
  published: ['Publicada', 'status-terminada'],
  failed: ['Falló', 'status-rechazada']
};
const CHANNEL = { facebook: 'Página', instagram: 'Instagram', catalog: 'Catálogo', marketplace: 'Marketplace' };
const FORMAT = { foto: 'Con foto', carrusel: 'Varias fotos', video: 'Video', texto: 'Solo texto', enlace: 'Con enlace' };
const pill = (s) => { const [label, cls] = STATE[s] || [s, '']; return `<span class="status-pill ${cls}">${esc(label)}</span>`; };
const odooDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z') : null);
const when = (s) => { const d = odooDate(s); return d ? fmtDate(d) : '—'; };

function tabs() {
  const t = [
    { key: 'publicaciones', label: 'Publicaciones' },
    { key: 'marketplace', label: 'Marketplace' },
    { key: 'catalogo', label: 'Catálogo' },
    { key: 'metricas', label: 'Métricas' }
  ];
  if (hasFeature('live_sale')) t.push({ key: 'envivo', label: 'En vivo' });
  t.push({ key: 'bandeja', label: 'Bandeja' });
  return t;
}

export default {
  title: 'Facebook e Instagram',
  hint: 'tu negocio en Facebook e Instagram, desde tu ERP',

  async render(el, { sub } = {}) {
    this.el = el;
    if (!hasFeature('facebook')) {
      // Base: locked, with what it does and the plan that includes it.
      el.innerHTML = `<div class="card">${emptyState('Facebook e Instagram, desde el plan Plataforma',
        'AndRho te dice qué publicar y cuándo, publica en tu página e Instagram cuando lo apruebas, mantiene tu catálogo de Meta al día con tu ERP, te prepara anuncios de Marketplace y te ayuda a vender en vivo.', '🔒')}
        <p style="text-align:center"><a class="primary-btn" href="#/configuracion">Ver planes</a></p></div>`;
      return;
    }
    this.status = await andrhoApi('/social/status');
    const T = tabs();
    const start = T.some((t) => t.key === sub) ? sub : 'publicaciones';
    el.innerHTML = `
      <div id="fbSetup"></div>
      ${tabStrip('fbTabs', T, start)}
      <div id="fbPanel"></div>`;
    this.drawSetup();
    const params = new URLSearchParams((window.location.hash.split('?')[1]) || '');
    const msg = { ok: 'Tu página de Facebook quedó conectada.', no_pages: 'Tu cuenta de Facebook no administra ninguna página. Crea una página (no sirve un perfil personal) y vuelve a conectar.', error: 'No pudimos conectar Facebook. Inténtalo otra vez.' }[params.get('meta')];
    if (msg) el.querySelector('#fbSetup').insertAdjacentHTML('afterbegin', `<div class="card live-notice">${esc(msg)}</div>`);
    wireTabs(el.querySelector('#fbTabs'), (t) => this.show(t));
    this.show(start);
  },

  onSubRoute(sub) {
    const btn = this.el && this.el.querySelector(`#fbTabs [data-tab="${sub}"]`);
    if (btn) btn.click();
  },

  // The connection: the Page, its Instagram and the catalog.
  drawSetup() {
    const s = this.status;
    const box = this.el.querySelector('#fbSetup');
    const page = (s.pages || []).find((p) => p.selected);
    const parts = [];
    if (page) {
      parts.push(`<span class="status-pill status-terminada">Página: ${esc(page.name)}</span>`);
      parts.push(page.instagram ? '<span class="status-pill status-terminada">Instagram conectado</span>'
        : '<span class="status-pill status-proceso" title="Liga tu cuenta profesional de Instagram a tu página en Meta Business Suite">Sin Instagram</span>');
      parts.push(s.catalog ? '<span class="status-pill status-terminada">Catálogo listo</span>' : '<span class="status-pill">Catálogo: se crea al aceptar la primera sugerencia</span>');
    }
    const connect = s.meta_ready && roleAtLeast('admin')
      ? `<button type="button" class="${page ? 'copy-btn' : 'primary-btn'}" data-connect>${page ? 'Reconectar' : 'Conectar Facebook'}</button>` : '';
    box.innerHTML = `<div class="card">
      ${page ? `<div class="section-head"><div>${parts.join(' ')}</div>${connect}</div>`
        : `<p style="margin-top:0"><strong>Conecta tu página de Facebook.</strong> AndRho te sugiere qué publicar, cuándo y qué agregar a tu catálogo; tú apruebas cada publicación antes de que salga.</p>
           ${s.meta_ready ? connect : '<p class="hint">La conexión con Facebook se activa cuando Meta apruebe a AndRho.</p>'}`}
      <p class="hint" style="margin-bottom:0">Las sugerencias están en el panel de AndRho, a la derecha: al aceptar una, AndRho la publica o la programa y queda registrada en tu ERP.
        ${s.posts_limit > 0 ? ` Te quedan <strong>${fmtNum(s.posts_left)} de ${fmtNum(s.posts_limit)}</strong> publicaciones este mes.` : ''}</p>
    </div>`;
    const b = box.querySelector('[data-connect]');
    if (b) b.addEventListener('click', async () => {
      try { const { url } = await andrhoApi('/social/meta/connect'); window.location = url; } catch (err) { alert(apiMsg(err)); }
    });
  },

  async show(tab) {
    setSubRoute('facebook', tab);
    const panel = this.el.querySelector('#fbPanel');
    panel.innerHTML = '<p class="loading-state">cargando…</p>';
    try {
      if (tab === 'marketplace') await this.marketplace(panel);
      else if (tab === 'catalogo') await this.catalog(panel);
      else if (tab === 'metricas') await this.metrics(panel);
      else if (tab === 'envivo') this.live(panel);
      else if (tab === 'bandeja') this.inbox(panel);
      else await this.posts(panel);
    } catch (err) {
      panel.innerHTML = err.status === 404
        ? emptyState('Tu ERP todavía no está listo', 'Facebook e Instagram usan tus productos del ERP. En cuanto esté listo, aquí aparece lo que publiques.', '⏳')
        : `<p class="empty-state">${esc(apiMsg(err))}</p>`;
    }
  },

  // --- Publicaciones ----------------------------------------------------------
  async posts(panel) {
    const { posts } = await andrhoApi('/social/posts');
    const list = posts.filter((p) => p.channel !== 'catalog');
    if (!list.length) {
      panel.innerHTML = emptyState('Todavía no publicas con AndRho',
        'Cuando aceptes una sugerencia como "Publícalo en tu página e Instagram", aquí verás qué se publicó, dónde y cuándo.', '📣');
      return;
    }
    panel.innerHTML = `<div class="card"><table><thead><tr><th>Dónde</th><th>Qué</th><th>Cuándo</th><th>Estado</th></tr></thead><tbody>
      ${list.map((p) => `<tr>
        <td>${esc(CHANNEL[p.channel] || p.channel)}</td>
        <td>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.products)}</a>` : esc(p.products)}
          ${p.caption ? `<details><summary class="hint">Texto</summary><p class="hint" style="white-space:pre-line">${esc(p.caption)}</p></details>` : ''}
          ${p.error ? `<p class="hint" style="color:var(--accent-danger)">${esc(p.error)}</p>` : ''}</td>
        <td class="mono">${p.state === 'scheduled' ? 'para ' + when(p.scheduled_at) : when(p.published_at || p.created_at)}</td>
        <td>${pill(p.state)}</td></tr>`).join('')}
    </tbody></table></div>`;
  },

  // --- Marketplace (asistido) -------------------------------------------------
  // Meta has no Marketplace API for regular sellers: AndRho prepares each
  // listing from the ERP and a person copies it into Marketplace.
  async marketplace(panel) {
    const { posts } = await andrhoApi('/social/posts?channel=marketplace');
    if (!posts.length) {
      panel.innerHTML = emptyState('Sin anuncios por publicar',
        'Cuando AndRho vea productos que conviene anunciar en Marketplace, te lo sugiere. Al aceptar, aquí aparece cada anuncio listo para copiar.', '🏷️');
      return;
    }
    const canEdit = roleAtLeast('editor');
    panel.innerHTML = `<p class="hint">Meta no deja publicar en Marketplace de forma automática. Copia cada campo, pégalo en Marketplace con las fotos del producto y marca el anuncio como publicado. Tu personal ve los mismos anuncios en el ERP (Redes sociales → Marketplace).</p>
      ${posts.map((p) => `<div class="card mk-card" data-id="${p.id}">
        <div class="section-head"><strong>${esc(p.title)}</strong>${pill(p.state)}</div>
        <div class="mk-field"><span class="hint">Título</span><span>${esc(p.title)}</span><button type="button" class="copy-btn" data-copy="${esc(p.title)}">Copiar</button></div>
        <div class="mk-field"><span class="hint">Precio</span><span>${fmtMoney(p.price)}</span><button type="button" class="copy-btn" data-copy="${esc(String(p.price))}">Copiar</button></div>
        <div class="mk-field"><span class="hint">Descripción</span><span style="white-space:pre-line">${esc(p.caption)}</span><button type="button" class="copy-btn" data-copy="${esc(p.caption)}">Copiar</button></div>
        ${p.state === 'draft' && canEdit ? `<div class="form-actions"><input type="url" placeholder="Enlace del anuncio (opcional)" data-url>
          <button type="button" class="primary-btn" data-done>Ya lo publiqué</button>
          <a class="copy-btn" href="https://www.facebook.com/marketplace/create/item" target="_blank" rel="noopener">Abrir Marketplace</a></div>`
          : p.url ? `<p><a href="${esc(p.url)}" target="_blank" rel="noopener">Ver anuncio</a> <span class="hint">${when(p.published_at)}</span></p>` : ''}
      </div>`).join('')}`;
    panel.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 1500); } catch { alert('No se pudo copiar; mantén presionado el texto para copiarlo.'); }
    }));
    panel.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', async () => {
      const card = b.closest('[data-id]');
      b.disabled = true;
      try {
        await andrhoApi(`/social/marketplace/${card.dataset.id}/published`, { method: 'POST', body: JSON.stringify({ url: card.querySelector('[data-url]').value }) });
        this.show('marketplace');
      } catch (err) { b.disabled = false; alert(apiMsg(err)); }
    }));
  },

  // --- Catálogo ---------------------------------------------------------------
  async catalog(panel) {
    const { products } = await andrhoApi('/social/catalog');
    if (!products.length) {
      panel.innerHTML = emptyState('Tu catálogo de Meta está vacío',
        'AndRho te sugiere agregar tus productos nuevos. Al aceptar, los copia de tu ERP con nombre, precio, foto y existencia; sirven para tus anuncios y tu catálogo de WhatsApp.', '🗂️');
      return;
    }
    panel.innerHTML = `<div class="card"><table><thead><tr><th>Producto</th><th class="num">Precio</th><th class="num">Existencia</th><th>En el catálogo desde</th></tr></thead><tbody>
      ${products.map((p) => `<tr><td>${esc(p.name)}</td><td class="num">${fmtMoney(p.price)}</td><td class="num">${fmtNum(p.stock)}</td><td class="mono">${when(p.synced_at)}</td></tr>`).join('')}
    </tbody></table></div>`;
  },

  // --- Métricas ---------------------------------------------------------------
  async metrics(panel) {
    const m = await andrhoApi('/social/metrics');
    if (!m.connected) { panel.innerHTML = emptyState('Conecta tu página', 'Con tu página conectada, aquí ves qué publicaciones y qué días te funcionan mejor.', '📊'); return; }
    if (m.token_invalid) { panel.innerHTML = emptyState('Tu conexión con Facebook venció', 'Vuelve a conectar tu página para ver tus métricas.', '🔌'); return; }
    if (!m.posts) { panel.innerHTML = emptyState('Tu página todavía no tiene publicaciones', 'Cuando publiques, aquí verás cómo responde tu público.', '📊'); return; }
    const rows = (list) => list.map((a) => `<tr><td>${esc(FORMAT[a.label] || a.label)}</td><td class="num">${fmtNum(a.posts)}</td><td class="num">${a.avg.toFixed(1)}</td></tr>`).join('');
    panel.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><p class="kpi-label">Publicaciones</p><p class="kpi-value">${fmtNum(m.posts)}</p><p class="kpi-sub">las últimas</p></div>
        <div class="kpi-card"><p class="kpi-label">Interacciones</p><p class="kpi-value">${fmtNum(m.engagement)}</p><p class="kpi-sub">reacciones, comentarios y compartidos</p></div>
        <div class="kpi-card"><p class="kpi-label">Por publicación</p><p class="kpi-value ai">${m.avg.toFixed(1)}</p></div>
      </div>
      <div class="live-cols">
        <div class="card"><h3 style="margin-top:0">Por formato</h3><table><thead><tr><th>Formato</th><th class="num">Publicaciones</th><th class="num">Interacciones promedio</th></tr></thead><tbody>${rows(m.formats)}</tbody></table></div>
        <div class="card"><h3 style="margin-top:0">Por día</h3><table><thead><tr><th>Día</th><th class="num">Publicaciones</th><th class="num">Interacciones promedio</th></tr></thead><tbody>${rows(m.weekdays)}</tbody></table></div>
      </div>
      <div class="card"><h3 style="margin-top:0">Las que mejor funcionaron</h3><table><thead><tr><th>Cuándo</th><th>Formato</th><th class="num">Reacciones</th><th class="num">Comentarios</th><th class="num">Compartidos</th></tr></thead><tbody>
        ${m.top.map((p) => `<tr><td class="mono"><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.created)}</a></td><td>${esc(FORMAT[p.format] || p.format)}</td><td class="num">${fmtNum(p.reactions)}</td><td class="num">${fmtNum(p.comments)}</td><td class="num">${fmtNum(p.shares)}</td></tr>`).join('')}
      </tbody></table></div>`;
  },

  // --- En vivo: its own section, same Meta connection ----------------------
  live(panel) {
    panel.innerHTML = `<div class="card"><p style="margin-top:0"><strong>Venta en vivo</strong>: organiza tu live, síguelo en tiempo real y publica lo que no se vendió. Usa la misma conexión con tu página.</p>
      <a class="primary-btn" href="#/envivo">Ir a En vivo</a></div>`;
  },

  // --- Bandeja: Messenger and Instagram Direct, next ---------------------------
  inbox(panel) {
    panel.innerHTML = emptyState('Bandeja de mensajes: muy pronto',
      'Aquí vas a responder los mensajes de Messenger (e Instagram, más adelante) con cada cliente ligado a tu ERP.', '💬');
  }
};
