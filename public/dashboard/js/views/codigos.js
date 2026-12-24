// Códigos de descuento (AndRho staff admins): AndRho's own codes
// (andrho-api internal/discounts). A 100% code for test companies, and
// promotions later. The price a code gives never changes once created: to
// change it, create another one and turn this one off.
import { andrhoApi, esc, fmtNum, fmtDate, openDrawer, closeDrawer, withPanel, PLAN_LABEL } from '../core.js';

const DURATION = { once: 'el primer mes', repeating: 'por varios meses', forever: 'siempre' };

let panelEl = null;
let planIds = [];

function statusOf(d) {
  const now = Date.now();
  if (!d.active) return ['Apagado', 'status-rechazada'];
  if (d.expires_at && new Date(d.expires_at).getTime() <= now) return ['Vencido', 'status-rechazada'];
  if (d.starts_at && new Date(d.starts_at).getTime() > now) return ['Programado', 'status-sugerida'];
  if (d.max_redemptions && d.redeemed >= d.max_redemptions) return ['Agotado', 'status-sugerida'];
  return ['Activo', 'status-terminada'];
}
const pill = (d) => { const [l, c] = statusOf(d); return `<span class="status-pill ${c}">${l}</span>`; };
const plansOf = (d) => (d.plans && d.plans.length ? d.plans.map((p) => PLAN_LABEL[p] || p).join(', ') : 'Todos');
const uses = (d) => `${fmtNum(d.redeemed)}${d.max_redemptions ? ` / ${fmtNum(d.max_redemptions)}` : ''}`;

async function render(el) {
  panelEl = el;
  const { codes, plans } = await andrhoApi('/admin/discounts');
  planIds = plans;
  el.innerHTML = `
    <div class="section-head">
      <p class="hint" style="margin:0">Se validan en el registro y al aplicarlos a un cliente. Al cobrador de pagos solo le llega el monto final.</p>
      <div class="head-actions"><button type="button" class="primary-btn" id="newCode">+ Nuevo código</button></div>
    </div>
    <div class="card">
      ${codes.length ? `<table>
        <thead><tr><th>Código</th><th>Descuento</th><th>Planes</th><th class="num">Usos</th><th>Vence</th><th>Estado</th><th>Nota</th></tr></thead>
        <tbody>${codes.map(({ discount: d, label }) => `
          <tr data-code="${esc(d.code)}" style="cursor:pointer">
            <td class="mono"><strong>${esc(d.code)}</strong></td><td>${esc(label)}</td><td>${esc(plansOf(d))}</td>
            <td class="num">${uses(d)}</td><td class="mono">${d.expires_at ? fmtDate(d.expires_at) : '—'}</td>
            <td>${pill(d)}</td><td>${esc(d.note || '')}</td>
          </tr>`).join('')}
        </tbody></table>` : '<p class="empty-state">Todavía no hay códigos. Crea uno del 100% para tus empresas de prueba.</p>'}
    </div>`;
  el.querySelector('#newCode').addEventListener('click', openCreate);
  el.querySelectorAll('tr[data-code]').forEach((tr) => tr.addEventListener('click', () => openCode(tr.dataset.code)));
}

function openCreate() {
  const box = openDrawer(`
    <p class="eyebrow">Nuevo código</p>
    <h1 class="drawer-title">Código de descuento</h1>
    <form class="invite-form" id="codeForm">
      <label>Código <input name="code" required maxlength="32" placeholder="PRUEBA100" autocomplete="off" style="text-transform:uppercase"></label>
      <label>Tipo
        <select name="kind"><option value="percent">Porcentaje</option><option value="amount">Monto fijo (Q)</option></select>
      </label>
      <label><span data-value-label>Porcentaje (1 a 100)</span> <input name="value" type="number" min="1" required value="100"></label>
      <label>Cuánto dura
        <select name="duration">
          <option value="forever">Siempre</option>
          <option value="once">Solo el primer mes</option>
          <option value="repeating">Varios meses</option>
        </select>
      </label>
      <label data-periods hidden>Cuántos meses con descuento <input name="periods" type="number" min="1" max="120" value="3"></label>
      <fieldset style="border:0;padding:0;margin:0">
        <legend class="hint" style="margin-bottom:6px">Planes (ninguno marcado = todos)</legend>
        ${planIds.map((p) => `<label style="flex-direction:row;align-items:center;gap:8px;text-transform:none"><input type="checkbox" name="plans" value="${esc(p)}" style="width:auto"> ${esc(PLAN_LABEL[p] || p)}</label>`).join('')}
      </fieldset>
      <label style="flex-direction:row;align-items:center;gap:8px;text-transform:none"><input type="checkbox" name="applies_to_setup" style="width:auto"> También descuenta la construcción del sitio web</label>
      <label>Máximo de usos (0 = sin límite) <input name="max_redemptions" type="number" min="0" value="0"></label>
      <label>Vence (opcional) <input name="expires_at" type="date"></label>
      <label>Nota <input name="note" maxlength="200" placeholder="Empresas de prueba"></label>
      <p class="form-error" hidden></p>
      <button type="submit">Crear código</button>
    </form>`);
  const form = box.querySelector('form');
  const sync = () => {
    box.querySelector('[data-periods]').hidden = form.duration.value !== 'repeating';
    box.querySelector('[data-value-label]').textContent = form.kind.value === 'percent' ? 'Porcentaje (1 a 100)' : 'Quetzales menos al mes';
    form.value.max = form.kind.value === 'percent' ? '100' : '';
  };
  form.kind.addEventListener('change', sync);
  form.duration.addEventListener('change', sync);
  sync();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    const btn = form.querySelector('button[type=submit]');
    const body = {
      code: form.code.value.trim().toUpperCase(),
      kind: form.kind.value,
      value: Number(form.value.value),
      duration: form.duration.value,
      periods: form.duration.value === 'repeating' ? Number(form.periods.value) : 0,
      plans: [...form.querySelectorAll('input[name=plans]:checked')].map((c) => c.value),
      applies_to_setup: form.applies_to_setup.checked,
      max_redemptions: Number(form.max_redemptions.value) || 0,
      // End of that day, Guatemala time.
      expires_at: form.expires_at.value ? new Date(`${form.expires_at.value}T23:59:59-06:00`).toISOString() : null,
      note: form.note.value.trim()
    };
    btn.disabled = true;
    try {
      await andrhoApi('/admin/discounts', { method: 'POST', body: JSON.stringify(body) });
      closeDrawer();
      withPanel(panelEl, render);
    } catch (ex) {
      err.textContent = ex.message;
      err.hidden = false;
      btn.disabled = false;
    }
  });
}

async function openCode(code) {
  const box = openDrawer();
  const { discount: d, label, accounts } = await andrhoApi(`/admin/discounts/${encodeURIComponent(code)}`);
  box.innerHTML = `
    <p class="eyebrow">Código de descuento · ${pill(d)}</p>
    <h1 class="drawer-title mono">${esc(d.code)}</h1>
    <p class="drawer-text">${esc(label)}</p>
    <div class="drawer-actions">
      <button type="button" class="primary-btn" data-toggle>${d.active ? 'Apagar' : 'Encender'}</button>
      <button type="button" class="copy-btn" data-copy>Copiar código</button>
    </div>
    <dl class="detail-kv">
      <dt>Descuento</dt><dd>${d.kind === 'percent' ? `${d.value}%` : `Q${fmtNum(d.value)} al mes`} · ${esc(DURATION[d.duration] || d.duration)}${d.duration === 'repeating' ? ` (${d.periods} meses)` : ''}</dd>
      <dt>Sitio web</dt><dd>${d.applies_to_setup ? 'También descuenta la construcción' : 'No toca la construcción'}</dd>
      <dt>Planes</dt><dd>${esc(plansOf(d))}</dd>
      <dt>Usos</dt><dd>${uses(d)}</dd>
      <dt>Inicia</dt><dd>${d.starts_at ? fmtDate(d.starts_at) : 'Ya'}</dd>
      <dt>Vence</dt><dd>${d.expires_at ? fmtDate(d.expires_at) : 'Nunca'}</dd>
      <dt>Creado</dt><dd>${fmtDate(d.created_at)}${d.created_by ? ` por ${esc(d.created_by)}` : ''}</dd>
      <dt>Nota</dt><dd>${esc(d.note || '—')}</dd>
    </dl>
    <p class="eyebrow">Clientes con este código</p>
    ${accounts.length ? `<table>
      <thead><tr><th>Empresa</th><th>Plan</th><th>Desde</th><th>Aplicado por</th></tr></thead>
      <tbody>${accounts.map((a) => `<tr><td><a href="#/clientes-andrho/${encodeURIComponent(a.site_id)}">${esc(a.company_name)}</a><br><span class="hint">${esc(a.email)}</span></td>
        <td>${esc(PLAN_LABEL[a.plan] || a.plan)}</td><td class="mono">${fmtDate(a.redeemed_at)}</td><td>${esc(a.applied_by || 'Registro')}</td></tr>`).join('')}
      </tbody></table>` : '<p class="hint">Nadie lo ha usado todavía.</p>'}
    <p class="hint" style="margin-top:16px">El descuento de un código no se puede editar: los clientes que ya lo tienen conservan lo que se les ofreció. Para otro precio, crea otro código y apaga este.</p>`;
  box.querySelector('[data-toggle]').addEventListener('click', async (e) => {
    e.target.disabled = true;
    await andrhoApi(`/admin/discounts/${encodeURIComponent(d.code)}`, { method: 'PATCH', body: JSON.stringify({ active: !d.active }) });
    withPanel(panelEl, render);
    openCode(d.code);
  });
  box.querySelector('[data-copy]').addEventListener('click', (e) => {
    navigator.clipboard?.writeText(d.code);
    e.target.textContent = 'Copiado';
    e.target.classList.add('copied');
  });
}

export default {
  title: 'Códigos de descuento',
  hint: 'para empresas de prueba y promociones',
  render
};
