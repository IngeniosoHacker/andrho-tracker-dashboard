// Clientes AndRho (AndRho staff admins): every account on AndRho, with
// search and filters, and each one's detail in the drawer: what they bought,
// their discount code (apply or remove it here), what they told us at
// signup, their site, connections, team, provisioning and activity.
// #/clientes-andrho/<site_id> opens that client directly.
import {
  andrhoApi, esc, fmtNum, fmtDate, openDrawer, closeDrawer, withPanel, setSubRoute, PLAN_LABEL, ROLE_LABEL
} from '../core.js';

const KEY = 'clientes-andrho';
const PAGE = 50;

export const BILLING = {
  pending_payment: ['Sin cobrar', 'status-sugerida'],
  comped: ['Gratis (código)', 'status-proceso'],
  active: ['Al día', 'status-terminada'],
  failed: ['Pago falló', 'status-rechazada'],
  '': ['Sin compra', '']
};
const JOB = { erp: 'ERP (Odoo)', whatsapp: 'WhatsApp', website: 'Sitio web', meta: 'Facebook e Instagram' };
const JOB_STATUS = { pendiente: ['En cola', 'status-sugerida'], en_proceso: ['En proceso', 'status-proceso'], listo: ['Listo', 'status-terminada'], esperando_vps: ['Preparando el servidor', 'status-proceso'], esperando_meta: ['Esperando a Meta', 'status-sugerida'], esperando_cliente: ['Le toca conectarlo', 'status-sugerida'], esperando_pago: ['Esperando su pago', 'status-sugerida'], error: ['Se reintentará', 'status-rechazada'] };
const SITE_STATUS = { offered: 'Ofrecido (su plan no lo incluye)', deploying: 'Desplegándose', live: 'Publicado', construyendo: 'Construyendo', publicado: 'Publicado' };

const q = (n) => `Q${fmtNum(n || 0)}`;
const pill = ([label, cls]) => `<span class="status-pill ${cls}">${esc(label)}</span>`;
const billingPill = (s) => pill(BILLING[s] || [s, '']);

let panelEl = null;
const filters = { q: '', plan: '', status: '', offset: 0 };

async function render(el, { sub } = {}) {
  panelEl = el;
  const params = new URLSearchParams({ q: filters.q, plan: filters.plan, status: filters.status, limit: PAGE, offset: filters.offset });
  const d = await andrhoApi(`/admin/accounts?${params}`);
  const from = d.total ? filters.offset + 1 : 0;
  const to = Math.min(filters.offset + PAGE, d.total);
  el.innerHTML = `
    <div class="section-head">
      <form class="head-actions" id="cliFilters" role="search" style="flex-wrap:wrap;gap:8px">
        <input type="search" name="q" value="${esc(filters.q)}" placeholder="Empresa, correo o site_id" aria-label="Buscar" class="role-select" style="min-width:220px">
        <select name="plan" class="role-select" aria-label="Plan">
          <option value="">Todos los planes</option>
          ${Object.entries(PLAN_LABEL).filter(([k]) => k !== 'galactico').map(([k, v]) => `<option value="${k}" ${filters.plan === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}
        </select>
        <select name="status" class="role-select" aria-label="Cobro">
          <option value="">Cualquier cobro</option>
          ${Object.entries(BILLING).map(([k, [v]]) => `<option value="${k || 'none'}" ${filters.status === (k || 'none') ? 'selected' : ''}>${esc(v)}</option>`).join('')}
        </select>
        <button type="submit" class="primary-btn">Buscar</button>
      </form>
      <p class="hint" style="margin:0">${fmtNum(d.total)} ${d.total === 1 ? 'cuenta' : 'cuentas'}${d.total > PAGE ? ` · ${from}–${to}` : ''}</p>
    </div>
    <div class="card">
      ${d.accounts.length ? `<table>
        <thead><tr><th>Empresa</th><th>Plan</th><th class="num">Al mes</th><th>Cobro</th><th>Código</th><th class="num">Usuarios</th><th>Creada</th><th>Última vez</th></tr></thead>
        <tbody>${d.accounts.map((a) => `
          <tr data-site="${esc(a.site_id)}" style="cursor:pointer">
            <td><strong>${esc(a.company_name)}</strong><br><span class="hint">${esc(a.owner_name ? `${a.owner_name} · ` : '')}${esc(a.email)}</span></td>
            <td>${esc(PLAN_LABEL[a.plan] || a.plan)}</td>
            <td class="num">${q(a.total)}</td>
            <td>${billingPill(a.billing_status)}</td>
            <td class="mono">${esc(a.discount_code || '—')}</td>
            <td class="num">${fmtNum(a.users)}</td>
            <td class="mono">${fmtDate(a.created_at)}</td>
            <td class="mono">${a.last_seen_at ? fmtDate(a.last_seen_at) : 'nunca'}</td>
          </tr>`).join('')}
        </tbody></table>` : '<p class="empty-state">Ninguna cuenta coincide.</p>'}
      ${d.total > PAGE ? `<div class="drawer-actions" style="margin-top:12px">
        <button type="button" class="copy-btn" data-page="-1" ${filters.offset === 0 ? 'disabled' : ''}>← Anteriores</button>
        <button type="button" class="copy-btn" data-page="1" ${to >= d.total ? 'disabled' : ''}>Siguientes →</button>
      </div>` : ''}
    </div>`;

  const form = el.querySelector('#cliFilters');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    Object.assign(filters, { q: form.q.value.trim(), plan: form.plan.value, status: form.status.value, offset: 0 });
    withPanel(el, render);
  });
  form.plan.addEventListener('change', () => form.requestSubmit());
  form.status.addEventListener('change', () => form.requestSubmit());
  el.querySelectorAll('[data-page]').forEach((b) => b.addEventListener('click', () => {
    filters.offset = Math.max(0, filters.offset + Number(b.dataset.page) * PAGE);
    withPanel(el, render);
  }));
  el.querySelectorAll('tr[data-site]').forEach((tr) => tr.addEventListener('click', () => {
    setSubRoute(KEY, tr.dataset.site);
    openClient(tr.dataset.site);
  }));
  if (sub) openClient(decodeURIComponent(sub));
}

async function openClient(site) {
  const box = openDrawer();
  try {
    const d = await andrhoApi(`/admin/accounts/${encodeURIComponent(site)}`);
    drawClient(box, d);
  } catch (ex) {
    box.innerHTML = `<p class="empty-state">${esc(ex.message)}</p>`;
  }
}

function drawClient(box, d) {
  const a = d.account;
  const p = d.purchase;
  const disc = d.discount;
  const applied = disc && disc.applied;
  const s = d.setup;
  const c = d.connections || {};
  box.innerHTML = `
    <p class="eyebrow">Cliente · ${billingPill(p ? p.billing_status : '')}</p>
    <h1 class="drawer-title">${esc(a.company_name)}</h1>
    <p class="drawer-text">${esc(a.email)} · <span class="mono">${esc(a.site_id)}</span></p>

    <dl class="detail-kv">
      <dt>Plan</dt><dd>${esc(PLAN_LABEL[a.plan] || a.plan)}</dd>
      <dt>Tipo de negocio</dt><dd>${esc(a.business_type || '—')}</dd>
      <dt>Creada</dt><dd>${fmtDate(a.created_at)}</dd>
      ${s && s.phone ? `<dt>Teléfono</dt><dd><a href="https://wa.me/${esc(s.phone.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(s.phone)}</a></dd>` : ''}
    </dl>

    <p class="eyebrow">Lo que compró</p>
    ${p ? `<dl class="detail-kv">
      <dt>Mensualidad</dt><dd>${q(p.total)}${applied ? ` → <strong>${q(applied.monthly_final)}</strong> con el código` : ''}</dd>
      <dt>Plan base</dt><dd>${q(p.base_price)}${p.addons_total ? ` + ${q(p.addons_total)} en complementos` : ''}</dd>
      ${(p.addons || []).length ? `<dt>Complementos</dt><dd>${p.addons.map((x) => `${esc(x.feature_id)}${x.qty > 1 ? ` ×${x.qty}` : ''}`).join(', ')}</dd>` : ''}
      <dt>Construcción del sitio</dt><dd>${p.setup_total ? q(p.setup_total) : '—'}${applied && applied.setup_off ? ` → <strong>${q(applied.setup_final)}</strong>` : ''}</dd>
      <dt>Cobro</dt><dd>${billingPill(p.billing_status)}${p.payment_provider && p.payment_provider !== 'noop' ? ` · ${esc(p.payment_provider)}` : ''}</dd>
    </dl>` : '<p class="hint">Cuenta de antes del registro con paquete: sin compra guardada.</p>'}

    <p class="eyebrow">Código de descuento</p>
    ${disc ? `<dl class="detail-kv">
      <dt>Código</dt><dd><a href="#/codigos">${esc(disc.code.code)}</a> · ${esc(disc.label)}</dd>
      ${disc.code.duration !== 'forever' ? `<dt>Meses con descuento</dt><dd>${fmtNum(disc.periods_left)} restantes</dd>` : ''}
      <dt>Aplicado</dt><dd>${fmtDate(disc.redeemed_at)} · ${esc(disc.applied_by || 'en el registro')}</dd>
      ${applied ? '' : '<dt>Ojo</dt><dd>No aplica a su plan actual</dd>'}
    </dl>
    <div class="drawer-actions"><button type="button" class="copy-btn" data-remove>Quitar código</button></div>` : ''}
    <form class="invite-form" id="applyCode" style="margin-bottom:20px">
      <label>${disc ? 'Cambiar por otro código' : 'Aplicar un código'}
        <input name="code" required placeholder="PRUEBA100" autocomplete="off" style="text-transform:uppercase">
      </label>
      <p class="form-error" hidden></p>
      <button type="submit">Aplicar</button>
    </form>

    ${s ? `<p class="eyebrow">Lo que nos contó al registrarse</p>
    <dl class="detail-kv">
      <dt>Camino</dt><dd>${s.setup === 'personalizada' ? 'Personalizado' : 'Rápido'}</dd>
      ${(s.modules || []).length ? `<dt>Módulos</dt><dd>${s.modules.map(esc).join(', ')}</dd>` : ''}
      ${s.description ? `<dt>Su negocio</dt><dd style="font-family:var(--font-ui);white-space:pre-wrap">${esc(s.description)}</dd>` : ''}
      ${s.brand_essence ? `<dt>Su marca</dt><dd style="font-family:var(--font-ui)">${esc(s.brand_essence)}</dd>` : ''}
      <dt>Logo</dt><dd>${s.has_logo ? 'Lo subió' : s.brand_help ? 'Quiere que se lo diseñemos' : 'No'}</dd>
    </dl>
    ${answersTable(s.answers)}` : ''}

    <p class="eyebrow">Sitio web y conexiones</p>
    <dl class="detail-kv">
      <dt>Sitio</dt><dd>${d.site ? `${esc(SITE_STATUS[d.site.status] || d.site.status)} · ${d.site.live_url ? `<a href="${esc(d.site.live_url)}" target="_blank" rel="noopener">${esc(d.site.custom_domain || d.site.host)}</a>` : esc(d.site.custom_domain || d.site.host)}` : '—'}</dd>
      <dt>ERP</dt><dd>${c.erp ? `<a href="${esc(c.erp)}" target="_blank" rel="noopener">${esc(c.erp.replace(/^https?:\/\//, ''))}</a>` : 'Sin ERP'}</dd>
      <dt>Facebook</dt><dd>${esc(c.meta_page || 'Sin conectar')}${c.instagram ? ' · con Instagram' : ''}</dd>
      <dt>WhatsApp</dt><dd>${esc(c.whatsapp || 'Sin número propio')}</dd>
    </dl>

    <p class="eyebrow">Equipo</p>
    <table><thead><tr><th>Persona</th><th>Rol</th><th>Desde</th></tr></thead>
      <tbody>${d.users.map((u) => `<tr><td>${esc(u.name || u.email)}<br><span class="hint">${esc(u.email)}${u.pending ? ' · invitación pendiente' : ''}</span></td><td>${esc(ROLE_LABEL[u.role] || u.role)}</td><td class="mono">${fmtDate(u.created_at)}</td></tr>`).join('')}</tbody>
    </table>

    <p class="eyebrow" style="margin-top:20px">Lo que AndRho le está preparando</p>
    ${d.provisioning.length ? `<table><thead><tr><th>Servicio</th><th>Estado</th><th>Detalle</th></tr></thead>
      <tbody>${d.provisioning.map((j) => `<tr><td>${esc(JOB[j.kind] || j.kind)}</td><td>${pill(JOB_STATUS[j.status] || [j.status, ''])}${j.status === 'en_proceso' && j.progress ? ` ${j.progress}%` : ''}</td><td>${esc(j.detail)}</td></tr>`).join('')}</tbody>
    </table>` : '<p class="hint">Nada en preparación.</p>'}

    <p class="eyebrow" style="margin-top:20px">Actividad reciente</p>
    ${d.events.length ? `<table><tbody>${d.events.map((e) => `<tr><td class="mono" style="white-space:nowrap">${fmtDate(e.created_at)}</td><td>${esc(e.description)}</td></tr>`).join('')}</tbody></table>` : '<p class="hint">Sin actividad.</p>'}
  `;

  const form = box.querySelector('#applyCode');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const next = await andrhoApi(`/admin/accounts/${encodeURIComponent(a.site_id)}/discount`, { method: 'PUT', body: JSON.stringify({ code: form.code.value.trim() }) });
      drawClient(box, next);
      withPanel(panelEl, render);
    } catch (ex) {
      err.textContent = ex.message;
      err.hidden = false;
      btn.disabled = false;
    }
  });
  const remove = box.querySelector('[data-remove]');
  if (remove) remove.addEventListener('click', async () => {
    if (!window.confirm(`¿Quitarle el código ${disc.code.code} a ${a.company_name}?`)) return;
    remove.disabled = true;
    const next = await andrhoApi(`/admin/accounts/${encodeURIComponent(a.site_id)}/discount`, { method: 'DELETE' });
    drawClient(box, next);
    withPanel(panelEl, render);
  });
}

// The signup's answers (whatever the survey had), as a two-column table.
function answersTable(answers) {
  if (!answers || typeof answers !== 'object') return '';
  const rows = Object.entries(answers).filter(([, v]) => v !== '' && v !== null && !(Array.isArray(v) && !v.length));
  if (!rows.length) return '';
  const show = (v) => (Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v));
  return `<details style="margin-bottom:20px"><summary class="hint" style="cursor:pointer">Respuestas del cuestionario (${rows.length})</summary>
    <dl class="detail-kv" style="margin-top:10px">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(show(v))}</dd>`).join('')}</dl></details>`;
}

export default {
  title: 'Clientes AndRho',
  hint: 'todas las cuentas, lo que compraron y su detalle',
  render,
  onSubRoute(sub) {
    if (sub) openClient(decodeURIComponent(sub));
    else closeDrawer();
  }
};
