// Pedidos por WhatsApp (andrho-api /orders/*), a tab of Facebook e
// Instagram: a sale is a menu of ERP products with their options; its link
// goes in a post and the buyer completes the order in the store's chat.
import { andrhoApi, esc, fmtMoney, fmtNum, fmtDate, roleAtLeast, emptyState } from '../core.js';

const apiMsg = (err) => (err.data && err.data.message) || err.message;
const put = (path, body) => andrhoApi(path, { method: 'PUT', body: JSON.stringify(body) });
const post = (path, body) => andrhoApi(path, { method: 'POST', body: JSON.stringify(body) });

const STATUS = {
  confirmado: ['Nuevo', 'status-sugerida'],
  preparando: ['Preparando', 'status-proceso'],
  en_camino: ['En camino', 'status-proceso'],
  listo: ['Listo para recoger', 'status-proceso'],
  entregado: ['Entregado', 'status-terminada'],
  cancelado: ['Cancelado', 'status-rechazada']
};
const MOVE = { preparando: 'Preparando', en_camino: 'Va en camino', listo: 'Listo para recoger', entregado: 'Entregado', cancelado: 'Cancelar' };
const PLACE = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', directo: 'Enlace directo' };

// "Grande +20" per line <-> {name, price}
const choicesText = (cs) => cs.map((c) => (c.price ? `${c.name} +${c.price}` : c.name)).join('\n');
function parseChoices(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(.*\S)\s*\+\s*Q?\s*(\d+(?:[.,]\d{1,2})?)$/i);
    return m ? { name: m[1], price: Number(m[2].replace(',', '.')) } : { name: l, price: 0 };
  });
}

export async function renderPedidos(panel) {
  const [{ orders }, { sales, number }] = await Promise.all([andrhoApi('/orders'), andrhoApi('/orders/sales')]);
  const canEdit = roleAtLeast('editor');
  const again = () => renderPedidos(panel).catch((err) => { panel.innerHTML = `<p class="empty-state">${esc(apiMsg(err))}</p>`; });
  panel.innerHTML = `
    ${number ? '' : '<div class="card live-notice"><strong>Conecta tu WhatsApp para recibir pedidos.</strong> Puedes preparar tus ventas desde ya; sus enlaces aparecen cuando conectes tu número en <a href="#/configuracion">Configuración</a>.</div>'}
    <div class="card">
      <div class="section-head"><h3 style="margin:0">Tus ventas</h3>${canEdit ? '<button type="button" class="primary-btn" data-new>Nueva venta</button>' : ''}</div>
      <p class="hint">Arma una venta con tus productos y sus opciones (tamaño, extras, sabores). Publica su enlace y tus clientes completan el pedido en tu WhatsApp, tocando botones.</p>
      <div data-form></div>
      ${sales.map((s) => saleCard(s, canEdit)).join('')}
    </div>
    <h3>Pedidos</h3>
    ${orders.length ? orders.map((o) => orderCard(o, canEdit)).join('') : emptyState('Todavía no hay pedidos', 'Cuando alguien confirme un pedido en tu WhatsApp, aparece aquí y en tu ERP.', '🧾')}`;

  const form = panel.querySelector('[data-form]');
  panel.querySelector('[data-new]')?.addEventListener('click', () => saleForm(form, null, again));
  panel.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); const t = b.textContent; b.textContent = 'Copiado'; setTimeout(() => { b.textContent = t; }, 1500); } catch { window.prompt('Copia el enlace:', b.dataset.copy); }
  }));
  sales.forEach((s) => {
    const card = panel.querySelector(`[data-sale="${s.id}"]`);
    const on = (sel, fn) => card.querySelector(sel)?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      try { await fn(); } catch (err) { alert(apiMsg(err)); }
      e.target.disabled = false;
    });
    on('[data-edit]', async () => { saleForm(form, s, again); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    on('[data-toggle]', async () => { await put(`/orders/sales/${s.id}/active`, { active: !s.active }); await again(); });
    on('[data-publish]', async () => {
      const box = card.querySelector('[data-caption]');
      box.hidden = false;
      box.innerHTML = `<p class="hint">Esto es lo que se publica en tu página, con las fotos de los productos. Cámbialo si quieres:</p>
        <textarea rows="7" style="width:100%"></textarea>
        <div class="form-actions"><button type="button" class="primary-btn">Publicar en mi página</button></div>`;
      const text = box.querySelector('textarea');
      text.value = `${s.menu.title}${s.menu.intro ? '\n' + s.menu.intro : ''}\n\nPide aquí por WhatsApp: ${s.links.facebook}`;
      const go = box.querySelector('button');
      go.addEventListener('click', async () => {
        go.disabled = true;
        try {
          const r = await post(`/orders/sales/${s.id}/publish`, { caption: text.value });
          box.innerHTML = `<p>Publicado. <a href="${esc(r.url)}" target="_blank" rel="noopener">Ver la publicación</a></p>`;
        } catch (err) { alert(apiMsg(err)); go.disabled = false; }
      });
    });
  });
  orders.forEach((o) => {
    const card = panel.querySelector(`[data-order="${o.id}"]`);
    card.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', async () => {
      const to = b.dataset.move;
      if (to === 'cancelado' && !confirm(`¿Cancelar el pedido ${o.code}? Le avisamos al cliente y se cancela en tu ERP.`)) return;
      b.disabled = true;
      try {
        const r = await put(`/orders/${o.id}/status`, { status: to });
        const notes = [];
        if (!r.told) notes.push('No pudimos avisarle al cliente por WhatsApp; escríbele desde tu teléfono.');
        if (!r.erp_ok) notes.push('No se pudo cancelar en tu ERP; cancélalo ahí.');
        if (notes.length) alert(notes.join('\n'));
        await again();
      } catch (err) { alert(apiMsg(err)); b.disabled = false; }
    }));
    card.querySelector('[data-send]')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = e.target.querySelector('input'), b = e.target.querySelector('button');
      if (!input.value.trim()) return;
      b.disabled = true;
      try { await post(`/orders/${o.id}/message`, { text: input.value }); input.value = ''; b.textContent = 'Enviado'; setTimeout(() => { b.textContent = 'Enviar'; }, 1500); } catch (err) { alert(apiMsg(err)); }
      b.disabled = false;
    });
  });
}

function saleCard(s, canEdit) {
  const links = Object.entries(PLACE).filter(([k]) => s.links[k]);
  return `<div class="card mk-card" data-sale="${s.id}">
    <div class="section-head"><strong>${esc(s.menu.title)}</strong><span class="status-pill ${s.active ? 'status-terminada' : ''}">${s.active ? 'Abierta' : 'Cerrada'}</span></div>
    <p class="hint">${fmtNum(s.menu.items.length)} ${s.menu.items.length === 1 ? 'producto' : 'productos'} · ${fmtNum(s.opened)} abrieron el chat · ${fmtNum(s.confirmed)} confirmaron · ${fmtMoney(s.sold)}</p>
    ${links.length && s.active ? `<p class="hint" style="margin-bottom:6px">Copia el enlace según dónde lo pongas; así sabes de dónde viene cada pedido:</p>
      <div class="form-actions">${links.map(([k, label]) => `<button type="button" class="copy-btn" data-copy="${esc(s.links[k])}">${label}</button>`).join('')}</div>` : ''}
    ${canEdit ? `<div class="form-actions" style="margin-top:10px">
      ${links.length && s.active ? '<button type="button" class="primary-btn" data-publish>Publicar en Facebook</button>' : ''}
      <button type="button" class="copy-btn" data-edit>Editar</button>
      <button type="button" class="copy-btn" data-toggle>${s.active ? 'Cerrar venta' : 'Abrir venta'}</button></div>` : ''}
    <div data-caption hidden></div>
  </div>`;
}

function orderCard(o, canEdit) {
  const [label, cls] = STATUS[o.status] || [o.status, ''];
  const diff = o.erp_order && Math.abs(o.erp_total - o.total) >= 0.01;
  const next = o.next.filter((s) => s !== (o.fulfil === 'delivery' ? 'listo' : 'en_camino'));
  return `<div class="card mk-card" data-order="${o.id}">
    <div class="section-head"><strong>${esc(o.code)} · ${esc(o.buyer || o.phone)}</strong><span class="status-pill ${cls}">${esc(label)}</span></div>
    <p class="hint">${fmtDate(new Date(o.confirmed_at))} · ${esc(o.sale)} · ${esc(PLACE[o.source] || o.source)} · ${esc(o.phone)}</p>
    <ul>${(o.lines || []).map((l) => `<li>${fmtNum(l.qty)} × ${esc(l.name)} <span class="hint">${esc((l.options || []).join(' · '))}</span></li>`).join('')}</ul>
    <p><strong>${fmtMoney(o.total)}</strong>${o.fee ? ` <span class="hint">con ${fmtMoney(o.fee)} de envío</span>` : ''} · ${o.fulfil === 'delivery' ? `Envío a: ${esc(o.address)}` : 'Pasa a recogerlo'}</p>
    ${o.note ? `<p class="hint">Indicaciones: ${esc(o.note)}</p>` : ''}
    <p class="hint">${o.erp_order ? `En tu ERP: ${esc(o.erp_order)}${diff ? `. Ojo: ahí suma ${fmtMoney(o.erp_total)}; revisa los impuestos.` : ''}` : esc(o.erp_error || 'Entrando a tu ERP…')}</p>
    ${canEdit && next.length ? `<div class="form-actions">${next.map((s) => `<button type="button" class="copy-btn" data-move="${s}">${MOVE[s]}</button>`).join('')}</div>` : ''}
    ${canEdit && o.can_write ? '<form class="form-actions" data-send style="margin-top:10px"><input type="text" maxlength="2000" placeholder="Escríbele por WhatsApp" aria-label="Mensaje para el cliente" style="flex:1;min-width:180px"><button class="copy-btn">Enviar</button></form>' : ''}
  </div>`;
}

// --- the sale's form ----------------------------------------------------------
async function saleForm(box, sale, done) {
  const m = sale ? structuredClone(sale.menu) : { title: '', intro: '', items: [], delivery: true, pickup: true, delivery_fee: 0, pickup_info: '', payment_info: '' };
  m.items.forEach((it) => { it.groups = it.groups || []; });
  box.innerHTML = `<form class="card invite-form article-form wa-sale-form">
    <label>Nombre de la venta<input name="title" maxlength="60" required placeholder="Pizzas del viernes"></label>
    <label>Saludo (opcional)<textarea name="intro" rows="2" maxlength="500" placeholder="Horno de leña, solo hoy."></textarea></label>
    <div><p class="quota-label">Productos</p><div data-items></div>
      <div class="form-actions"><input type="search" data-q placeholder="Buscar en tu inventario" aria-label="Buscar en tu inventario"><button type="button" class="copy-btn" data-find>Buscar</button></div>
      <div data-found></div></div>
    <div class="form-actions"><label class="wa-check"><input type="checkbox" name="delivery"> Hago envíos</label><label class="wa-check"><input type="checkbox" name="pickup"> Pueden recoger</label></div>
    <label>Precio del envío (Q)<input name="delivery_fee" type="number" min="0" step="0.01"></label>
    <label>Dónde y cuándo recoger<input name="pickup_info" maxlength="300" placeholder="Zona 10, de 12 a 8"></label>
    <label>Cómo pagan (AndRho no cobra por ti)<textarea name="payment_info" rows="2" maxlength="500" placeholder="Efectivo al recibir o transferencia a…"></textarea></label>
    <div class="form-actions"><button class="primary-btn">${sale ? 'Guardar cambios' : 'Crear venta'}</button><button type="button" class="secondary copy-btn" data-close>Cerrar</button></div>
  </form>`;
  const form = box.querySelector('form');
  for (const k of ['title', 'intro', 'pickup_info', 'payment_info', 'delivery_fee']) form.elements[k].value = m[k];
  form.elements.delivery.checked = m.delivery;
  form.elements.pickup.checked = m.pickup;
  const items = box.querySelector('[data-items]');

  // What's typed goes back to `m` before any redraw or save.
  const read = () => {
    items.querySelectorAll('[data-i]').forEach((el) => {
      const it = m.items[Number(el.dataset.i)];
      it.price = Number(el.querySelector('[data-price]').value) || 0;
      it.description = el.querySelector('[data-desc]').value.trim();
      el.querySelectorAll('[data-g]').forEach((gel) => {
        const gr = it.groups[Number(gel.dataset.g)];
        gr.name = gel.querySelector('[data-name]').value.trim();
        gr.required = gel.querySelector('[data-req]').checked;
        gr.max = Number(gel.querySelector('[data-max]').value) || 1;
        gr.choices = parseChoices(gel.querySelector('[data-choices]').value);
      });
    });
  };
  const draw = () => {
    items.innerHTML = m.items.map((it, i) => `<div class="card mk-card" data-i="${i}">
      <div class="section-head"><strong>${esc(it.name)}</strong><button type="button" class="copy-btn" data-rm>Quitar</button></div>
      <label>Precio (Q)<input type="number" min="0" step="0.01" data-price value="${esc(String(it.price))}"></label>
      <label>Descripción corta<input data-desc maxlength="60" value="${esc(it.description || '')}"></label>
      ${it.groups.map((gr, g) => `<div class="card" data-g="${g}">
        <label>Pregunta<input data-name maxlength="60" value="${esc(gr.name)}" placeholder="Tamaño"></label>
        <label>Opciones, una por línea (con +precio si cuesta más)<textarea data-choices rows="4" placeholder="Mediana&#10;Grande +20">${esc(choicesText(gr.choices))}</textarea></label>
        <div class="form-actions"><label class="wa-check"><input type="checkbox" data-req ${gr.required ? 'checked' : ''}> Obligatoria</label>
          <label class="wa-check">Puede elegir hasta <input type="number" min="1" max="30" data-max value="${gr.max || 1}" style="width:64px"></label>
          <button type="button" class="copy-btn" data-rmg>Quitar pregunta</button></div></div>`).join('')}
      <button type="button" class="copy-btn" data-addg>+ Opciones (tamaño, extras, sabor…)</button>
    </div>`).join('') || '<p class="hint">Busca un producto y agrégalo.</p>';
    items.querySelectorAll('[data-i]').forEach((el) => {
      const i = Number(el.dataset.i);
      el.querySelector('[data-rm]').addEventListener('click', () => { read(); m.items.splice(i, 1); draw(); });
      el.querySelector('[data-addg]').addEventListener('click', () => { read(); m.items[i].groups.push({ name: '', required: true, max: 1, choices: [] }); draw(); });
      el.querySelectorAll('[data-g]').forEach((gel) => gel.querySelector('[data-rmg]').addEventListener('click', () => { read(); m.items[i].groups.splice(Number(gel.dataset.g), 1); draw(); }));
    });
  };
  draw();

  const q = box.querySelector('[data-q]'), found = box.querySelector('[data-found]');
  const find = async () => {
    found.innerHTML = '<p class="hint">Buscando…</p>';
    try {
      const { products } = await andrhoApi('/orders/products?q=' + encodeURIComponent(q.value));
      found.innerHTML = products.length ? `<div class="form-actions">${products.slice(0, 30).map((p, i) => `<button type="button" class="copy-btn" data-add="${i}">+ ${esc(p.name)} · ${fmtMoney(p.price)}</button>`).join('')}</div>`
        : '<p class="hint">No hay productos con ese nombre. Agrégalo primero en tu inventario.</p>';
      found.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => {
        const p = products[Number(b.dataset.add)];
        read();
        m.items.push({ product_id: p.id, name: p.name, description: (p.description || '').slice(0, 60), price: p.price, groups: [] });
        draw();
      }));
    } catch (err) {
      found.innerHTML = `<p class="hint">${esc(err.status === 404 ? 'Tu ERP todavía no está listo; en cuanto lo esté podrás elegir productos.' : apiMsg(err))}</p>`;
    }
  };
  box.querySelector('[data-find]').addEventListener('click', find);
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); find(); } });
  box.querySelector('[data-close]').addEventListener('click', () => { box.innerHTML = ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    read();
    for (const k of ['title', 'intro', 'pickup_info', 'payment_info']) m[k] = form.elements[k].value.trim();
    m.delivery_fee = Number(form.elements.delivery_fee.value) || 0;
    m.delivery = form.elements.delivery.checked;
    m.pickup = form.elements.pickup.checked;
    const b = form.querySelector('.primary-btn');
    b.disabled = true;
    try {
      if (sale) await put(`/orders/sales/${sale.id}`, m); else await post('/orders/sales', m);
      await done();
    } catch (err) { alert(apiMsg(err)); b.disabled = false; }
  });
}
