// Agregar productos o clientes a mano (Inventario, Clientes): a small form
// per record that goes through the same ETL as a migration (POST
// /erp/import: amounts like "Q1,250.50" and duplicates normalized, a dry
// run to review, then the load into the ERP). Many at once → "Subir un
// CSV" opens the migration (views/migrate.js).
import { andrhoApi, esc, fmtNum, openDrawer, closeDrawer } from '../core.js';
import { FIELDS, openMigration } from './migrate.js';

const KIND = {
  products: { one: 'producto', many: 'productos', title: 'Agregar productos' },
  customers: { one: 'cliente', many: 'clientes', title: 'Agregar clientes' }
};
// Hints for the fields people type by hand.
const PLACEHOLDER = {
  name: { products: 'Camisa polo azul M', customers: 'María López' },
  code: 'SKU-001', price: 'Q150.00', cost: 'Q90', qty: '12', category: 'Ropa', barcode: '7401234567890',
  email: 'maria@correo.com', phone: '+502 5555 5555', vat: '1234567-8', street: '4a Av 1-2, Zona 10', city: 'Guatemala', company: 'Empresa S.A.'
};
const NUMERIC = new Set(['price', 'cost', 'qty']);

export function openAddRecords(kind, onDone) {
  const k = KIND[kind];
  const fields = FIELDS[kind];
  let records = [{}];

  const box = openDrawer(`
    <p class="eyebrow">${esc(k.title)}</p>
    <h1 class="drawer-title">Agrega tus ${k.many} desde aquí</h1>
    <p class="drawer-text">Llena uno o varios; los revisamos (precios, duplicados, nombres) antes de guardarlos en tu ERP.</p>
    <div class="add-csv">
      <span class="hint">¿Tienes muchos en Excel o en otro sistema?</span>
      <button type="button" class="copy-btn" data-csv>Subir un CSV</button>
    </div>
    <div data-records></div>
    <button type="button" class="copy-btn" data-more>+ Otro ${k.one}</button>
    <div class="add-actions"><button type="button" class="primary-btn" data-check>Revisar</button></div>
    <div data-report></div>
  `);
  const list = box.querySelector('[data-records]');
  const report = box.querySelector('[data-report]');

  // Keeps what was typed before redrawing the forms.
  const read = () => {
    list.querySelectorAll('[data-rec]').forEach((form) => {
      const i = Number(form.dataset.rec);
      form.querySelectorAll('[data-f]').forEach((inp) => { records[i][inp.dataset.f] = inp.value; });
    });
  };

  const draw = () => {
    list.innerHTML = records.map((r, i) => `
      <fieldset class="add-record" data-rec="${i}">
        <legend>${esc(k.one[0].toUpperCase() + k.one.slice(1))} ${i + 1}${records.length > 1 ? ` <button type="button" class="danger-link" data-del="${i}">Quitar</button>` : ''}</legend>
        <div class="map-grid">
          ${fields.map(([key, label]) => `
            <label>${esc(label)}${key === 'name' ? ' *' : ''}
              <input data-f="${key}" value="${esc(r[key] || '')}" ${NUMERIC.has(key) ? 'inputmode="decimal"' : ''}
                placeholder="${esc(typeof PLACEHOLDER[key] === 'object' ? PLACEHOLDER[key][kind] : PLACEHOLDER[key] || '')}" />
            </label>`).join('')}
        </div>
      </fieldset>`).join('');
    list.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      read();
      records.splice(Number(b.dataset.del), 1);
      report.innerHTML = '';
      draw();
    }));
    // Any change makes the last review stale.
    list.querySelectorAll('[data-f]').forEach((inp) => inp.addEventListener('input', () => { report.innerHTML = ''; }));
  };
  draw();

  box.querySelector('[data-more]').addEventListener('click', () => {
    read();
    records.push({});
    report.innerHTML = '';
    draw();
    const last = list.querySelector(`[data-rec="${records.length - 1}"] [data-f="name"]`);
    if (last) last.focus();
  });
  box.querySelector('[data-csv]').addEventListener('click', () => openMigration(kind, onDone));
  box.querySelector('[data-check]').addEventListener('click', () => run(true));
  list.querySelector('[data-f="name"]')?.focus();

  // Only the rows with something typed; the row numbers in the ETL's
  // report are the forms' numbers, so empty forms are dropped first.
  const rows = () => {
    read();
    const clean = records.map((r) => Object.fromEntries(Object.entries(r).map(([f, v]) => [f, String(v || '').trim()]).filter(([, v]) => v !== '')));
    const filled = clean.filter((r) => Object.keys(r).length);
    if (filled.length && filled.length !== records.length) {
      records = records.filter((_, i) => Object.keys(clean[i]).length);
      draw();
    }
    return filled;
  };

  async function run(dry) {
    const data = rows();
    if (!data.some((r) => Object.keys(r).length)) {
      report.innerHTML = `<p class="form-error">Escribe al menos el nombre de un ${k.one}.</p>`;
      return;
    }
    report.innerHTML = `<p class="loading-state">${dry ? 'revisando…' : 'guardando en tu ERP…'}</p>`;
    try {
      const r = await andrhoApi('/erp/import', { method: 'POST', body: JSON.stringify({ kind, filename: 'ingreso manual', dry_run: dry, rows: data }) });
      const cols = fields.filter(([key]) => data.some((d) => d[key] != null));
      report.innerHTML = `
        ${r.issues.length ? `<ul class="issue-list">${r.issues.map((i) => `<li><span class="mono">${esc(k.one)} ${i.row}</span> ${esc(i.message)}</li>`).join('')}</ul>` : ''}
        ${dry && r.preview.length ? `<p class="eyebrow" style="margin-top:14px">Así quedarán en tu ERP</p>
          <table><thead><tr>${cols.map(([, l]) => `<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>
          ${r.preview.map((p) => `<tr>${cols.map(([key]) => `<td>${esc(p[key] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
        ${dry
          ? `<button type="button" class="primary-btn" data-go ${r.valid ? '' : 'disabled'} style="margin-top:14px">Guardar ${fmtNum(r.valid)} ${r.valid === 1 ? k.one : k.many}</button>`
          : `<p class="drawer-note">Listo: ${fmtNum(r.created)} nuevos${r.updated ? ` y ${fmtNum(r.updated)} actualizados` : ''} en tu ERP.${kind === 'customers' ? ' Aparecen en la lista de Clientes en cuanto te compren.' : ''}</p>
             <button type="button" class="copy-btn" data-again>Agregar más</button> <button type="button" class="copy-btn" data-close>Cerrar</button>`}
      `;
      report.querySelector('[data-go]')?.addEventListener('click', () => run(false));
      report.querySelector('[data-close]')?.addEventListener('click', () => { closeDrawer(); onDone && onDone(); });
      report.querySelector('[data-again]')?.addEventListener('click', () => {
        records = [{}];
        report.innerHTML = '';
        draw();
        onDone && onDone();
      });
    } catch (err) {
      report.innerHTML = `<p class="form-error">${esc(err.message)}</p>`;
    }
  }
}
