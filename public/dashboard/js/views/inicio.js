// Inicio: each person picks the cards they want to see first (saved in
// andrho-api's /account/me/preferences, so they follow them to any device).
// Each card loads on its own; one that has no data (no ERP, no tracker
// yet) says so instead of breaking the page.
import { andrhoApi, siteApi, esc, fmtNum, fmtMoney, session, hasFeature } from '../core.js';
import { erpStatus, onErpStatus, openErp } from '../erpstatus.js';

// Accesos directos: the modules the business works in every day, one tap
// from Inicio. The point of sale (when its ERP has registers: it lands on
// Odoo's point of sale, logged in) and the live sales (when the business
// turned them on: the live on air, or organizing the next one).
const POS_PATH = '/odoo/action-point_of_sale.action_pos_config_kanban';

async function loadShortcuts(box) {
  const tiles = [];
  const [pos, lives] = await Promise.all([
    erpStatus().then((st) => (st && st.state === 'listo' ? andrhoApi('/erp/branches') : null)).catch(() => null),
    hasFeature('live_sale') ? andrhoApi('/live/sessions').catch(() => ({ lives: [] })) : null
  ]);
  const registers = (pos && pos.points_of_sale) || [];
  if (registers.length) {
    const open = registers.filter((p) => p.open);
    const sales = registers.reduce((n, p) => n + (p.sales_today || 0), 0);
    tiles.push({
      key: 'pos', icon: '🧾', title: 'Punto de venta',
      sub: open.length ? `${open.length === 1 ? `Caja ${open[0].name} abierta` : `${open.length} cajas abiertas`} · ${fmtMoney(sales)} hoy`
        : `${registers.length === 1 ? registers[0].name : `${registers.length} cajas`} · cerrada${registers.length === 1 ? '' : 's'}`,
      cta: open.length ? 'Ir a vender' : 'Abrir caja'
    });
  }
  if (lives) {
    const list = lives.lives || [];
    const onAir = list.find((l) => l.status === 'live');
    const ready = list.find((l) => l.status === 'ready');
    if (onAir) tiles.push({ key: 'live', icon: '🔴', title: 'Estás en vivo', sub: onAir.name, cta: 'Volver al live', href: '#/envivo/vivo', hot: true });
    else if (ready) tiles.push({ key: 'live', icon: '🎥', title: 'Tu próximo live', sub: ready.name, cta: 'Empezar', href: '#/envivo/vivo' });
    else tiles.push({ key: 'live', icon: '🎥', title: 'Venta en vivo', sub: 'Arma tu próximo live con tus productos', cta: 'Organizar un live', href: '#/envivo/organizar' });
    tiles.push({ key: 'envios', icon: '📦', title: 'Envíos de tus lives', sub: 'Tarjetas de envío de lo que se vendió', cta: 'Ver envíos', href: '#/envivo/tarjetas' });
  }
  if (!tiles.length || !box.isConnected) return;
  box.innerHTML = `<p class="eyebrow" style="margin:0 0 8px">Accesos directos</p>
    <div class="shortcuts">${tiles.map((t) => `
      <${t.href ? `a href="${t.href}"` : 'button type="button"'} class="shortcut${t.hot ? ' is-hot' : ''}" data-shortcut="${t.key}">
        <span class="shortcut-icon" aria-hidden="true">${t.icon}</span>
        <span class="shortcut-text"><strong>${esc(t.title)}</strong><span>${esc(t.sub)}</span></span>
        <span class="shortcut-cta">${esc(t.cta)} →</span>
      </${t.href ? 'a' : 'button'}>`).join('')}
    </div>`;
  box.hidden = false;
  box.querySelector('[data-shortcut="pos"]')?.addEventListener('click', () => {
    openErp(POS_PATH).catch((err) => alert(`No pudimos abrir tu punto de venta: ${err.message}`));
  });
}

const WIDGETS = {
  ventas_hoy: {
    label: 'Ventas de hoy', icon: '🧾',
    async load() {
      const d = await andrhoApi('/erp/branches');
      const total = d.points_of_sale.reduce((n, p) => n + p.sales_today, 0);
      const orders = d.points_of_sale.reduce((n, p) => n + p.orders_today, 0);
      return { value: fmtMoney(total), sub: `${fmtNum(orders)} ${orders === 1 ? "venta" : "ventas"} · ${d.points_of_sale.filter((p) => p.open).length} cajas abiertas`, href: '#/sucursales' };
    }
  },
  visitas: {
    label: 'Visitas al sitio', icon: '🌐',
    async load() {
      const d = await siteApi('/overview');
      return { value: fmtNum(d.sessionsLast30d), sub: 'en los últimos 30 días', href: '#/web' };
    }
  },
  agotados: {
    label: 'Inventario por reponer', icon: '📦',
    async load() {
      const d = await andrhoApi('/erp/inventory');
      return { value: fmtNum(d.summary.out_of_stock + d.summary.low_stock), sub: `${fmtNum(d.summary.out_of_stock)} agotados · ${fmtNum(d.summary.low_stock)} por agotarse`, href: '#/inventario', alert: d.summary.out_of_stock > 0 };
    }
  },
  clientes_riesgo: {
    label: 'Clientes que no han vuelto', icon: '🫥',
    async load() {
      const d = await andrhoApi('/erp/customers');
      const risk = d.customers.filter((c) => c.at_risk);
      return { value: fmtNum(risk.length), sub: risk.slice(0, 2).map((c) => c.name).join(', ') || 'todos tus frecuentes siguen viniendo', href: '#/clientes', alert: risk.length > 0 };
    }
  },
  prospectos: {
    label: 'Prospectos', icon: '🔭',
    async load() {
      const d = await andrhoApi('/erp/leads');
      return { value: fmtNum(d.leads.length), sub: d.source === 'crm' ? `${fmtMoney(d.leads.reduce((n, l) => n + (l.expected || 0), 0))} en juego` : 'contactos sin compra', href: '#/prospectos' };
    }
  },
  sugerencias: {
    label: 'Sugerencias por decidir', icon: '💡',
    async load() {
      const d = await andrhoApi('/suggestions');
      const open = d.suggestions.filter((s) => s.status === 'sugerida');
      return { value: fmtNum(open.length), sub: open[0] ? open[0].title : 'nada pendiente', href: `#/${open[0] ? open[0].section : 'inicio'}` };
    }
  },
  equipo: {
    label: 'Equipo en línea', icon: '👥',
    async load() {
      const d = await andrhoApi('/account/presence');
      const on = d.presence.filter((p) => p.online);
      return { value: fmtNum(on.length), sub: `${fmtNum(on.filter((p) => p.status === 'disponible').length)} disponibles`, href: '#/usuarios' };
    }
  },
  ia: {
    label: 'Lecturas de IA en tu sitio', icon: '◆',
    async load() {
      const d = await siteApi(`/ai-visibility?month=${new Date().toISOString().slice(0, 7)}`);
      return { value: fmtNum(d.aiCrawlerHits.total), sub: `${fmtNum(d.aiReferralTraffic.total)} visitas desde asistentes este mes`, href: '#/web/ia' };
    }
  }
};
const DEFAULT = ['ventas_hoy', 'visitas', 'agotados', 'sugerencias', 'equipo'];

let prefs = {};

async function savePrefs() {
  try { prefs = await andrhoApi('/account/me/preferences', { method: 'PUT', body: JSON.stringify(prefs) }); } catch {}
}

function cardsHtml(keys) {
  return keys.filter((k) => WIDGETS[k]).map((k) => `
    <a class="kpi-card home-card" data-widget="${k}" href="#">
      <p class="kpi-label"><span aria-hidden="true">${WIDGETS[k].icon}</span> ${esc(WIDGETS[k].label)}</p>
      <p class="kpi-value"><span class="loading-dots">…</span></p>
      <p class="kpi-sub"></p>
    </a>`).join('');
}

// An ERP card while the ERP is being created: its progress, and the real
// numbers as soon as it's ready.
async function showErpProgress(card) {
  const s = await erpStatus().catch(() => null);
  if (!s || s.state !== 'creando') return;
  const paint = (st) => {
    card.querySelector('.kpi-sub').innerHTML = `Creando tu ERP · ${Math.round(st.progress)}%
      <span class="erp-bar erp-bar-mini"><span style="width:${Math.max(st.progress, 3)}%"></span></span>`;
  };
  paint(s);
  card.href = '#/inicio';
  const off = onErpStatus((next) => {
    if (!card.isConnected) { off(); return; }
    if (next.state === 'listo') { off(); fill(card); return; }
    paint(next);
  });
}

async function fill(card) {
  const w = WIDGETS[card.dataset.widget];
  try {
    const d = await w.load();
    card.querySelector('.kpi-value').textContent = d.value;
    card.querySelector('.kpi-sub').textContent = d.sub;
    card.href = d.href;
    card.classList.toggle('home-alert', !!d.alert);
  } catch (err) {
    card.querySelector('.kpi-value').innerHTML = '<span class="hint">—</span>';
    card.querySelector('.kpi-sub').textContent = err.message === 'erp_not_connected' ? 'Conecta tu ERP para verlo' : 'Sin datos todavía';
    card.href = err.message === 'erp_not_connected' ? '#/configuracion' : '#/inicio';
    if (err.message === 'erp_not_connected') showErpProgress(card);
  }
}

function render(el) {
  const keys = prefs.home && prefs.home.length ? prefs.home : DEFAULT;
  const name = session.account.displayName || session.account.companyName || '';
  el.innerHTML = `
    <div class="section-head">
      <p class="welcome">Hola${name ? ', ' + esc(name.split(' ')[0]) : ''}.</p>
      <button type="button" class="copy-btn" id="homeEdit">Personalizar</button>
    </div>
    <div id="homeShortcuts" class="home-shortcuts" hidden></div>
    <div class="kpi-grid home-grid">${cardsHtml(keys)}</div>
    <div class="card home-editor" id="homeEditor" hidden>
      <h2>Lo que quieres ver primero</h2>
      <ul class="home-pick">
        ${[...keys, ...Object.keys(WIDGETS).filter((k) => !keys.includes(k))].map((k) => `
          <li data-key="${k}">
            <label><input type="checkbox" ${keys.includes(k) ? 'checked' : ''} /> ${WIDGETS[k].icon} ${esc(WIDGETS[k].label)}</label>
            <span><button type="button" class="link-btn" data-move="-1" aria-label="Subir">↑</button> <button type="button" class="link-btn" data-move="1" aria-label="Bajar">↓</button></span>
          </li>`).join('')}
      </ul>
      <button type="button" class="primary-btn" id="homeSave">Guardar</button>
    </div>
  `;
  loadShortcuts(el.querySelector('#homeShortcuts'));
  el.querySelectorAll('[data-widget]').forEach(fill);
  const editor = el.querySelector('#homeEditor');
  el.querySelector('#homeEdit').addEventListener('click', () => { editor.hidden = !editor.hidden; });
  editor.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('li');
    const sib = b.dataset.move === '-1' ? li.previousElementSibling : li.nextElementSibling;
    if (sib) b.dataset.move === '-1' ? sib.before(li) : sib.after(li);
  }));
  el.querySelector('#homeSave').addEventListener('click', async () => {
    prefs.home = [...editor.querySelectorAll('li')].filter((li) => li.querySelector('input').checked).map((li) => li.dataset.key);
    await savePrefs();
    render(el);
  });
}

export default {
  title: 'Inicio',
  hint: 'lo que quieres ver primero',
  async render(el) {
    try { prefs = await andrhoApi('/account/me/preferences'); } catch { prefs = {}; }
    render(el);
  }
};
