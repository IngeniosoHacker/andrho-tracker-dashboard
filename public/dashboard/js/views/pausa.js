// Panel en pausa: a monthly charge failed and its grace (billing.GraceDays
// in andrho-api) is over. Only "Tu pago" is shown until it is paid; the
// site, the ERP and the buyers' messages keep running meanwhile.
import { roleAtLeast } from '../core.js';
import { loadBilling, billingCard, wireBilling, resumeReturnedPayment } from '../payments.js';

async function render(el) {
  el.innerHTML = '<p class="loading-state">cargando…</p>';
  // Back from paying on Recurrente's own page (?pago=ok): confirm first.
  if ((await resumeReturnedPayment())?.paid) { window.location.reload(); return; }
  const billing = await loadBilling();
  const isOwner = roleAtLeast('owner');
  el.innerHTML = `
    <div class="card pause-card">
      <p class="eyebrow">Tu panel está en pausa</p>
      <h2>Falta el pago de tu plan</h2>
      <p>El último cobro de tu tarjeta no pasó y ya terminaron tus días de gracia. Tu sitio web, tu ERP y los mensajes a tus compradores <strong>siguen funcionando</strong>; el panel vuelve completo en cuanto pagues, sin cargo extra.</p>
      ${isOwner ? '' : '<p class="hint">Solo el dueño de la cuenta puede pagar: avísale.</p>'}
    </div>
    ${billingCard(billing, isOwner)}`;
  wireBilling(el, () => window.location.reload());
}

export default { title: 'Tu pago', hint: 'Tu panel vuelve en cuanto pagues', render };
