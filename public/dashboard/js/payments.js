// Card payments with Recurrente (andrho-api handlers/payments.go): the
// "Tu pago" card in Configuración. The checkout opens inside the dashboard
// (an iframe of app.recurrente.com with embed=true, which tells us the
// result with postMessage); "Abrir en otra pestaña" is the same checkout as
// its own page, which comes back to ?pago=ok. Either way the API asks
// Recurrente before the plan counts as paid.
import { andrhoApi, esc, openDrawer, closeDrawer } from './core.js';

const RECURRENTE = 'https://app.recurrente.com';
const PENDING = 'andrho_pending_checkout';
const q = (n) => `Q${Number(n || 0).toLocaleString('en-US')}`;
const pill = (label, cls) => `<span class="status-pill ${cls}">${esc(label)}</span>`;

export async function loadBilling() {
  try { return await andrhoApi('/account/billing'); } catch { return null; }
}

// The grace after a failed charge (b.grace from andrho-api billing.Grace).
function graceText(b) {
  const g = b.grace || {};
  if (g.paused) return 'Tus días de gracia terminaron: paga para que tu panel vuelva completo, sin cargo extra.';
  if (g.days_left > 0) return `Te ${g.days_left === 1 ? 'queda 1 día' : `quedan ${g.days_left} días`} para pagar sin cargo extra; después tu panel queda en pausa (tu sitio, tu ERP y tus mensajes siguen).`;
  return 'Paga de nuevo para mantener tu plan.';
}

// The card. b = GET /account/billing.
export function billingCard(b, isOwner) {
  if (!b || !b.status) return '';
  const test = b.sandbox ? ` ${pill('Modo prueba', 'status-sugerida')}` : '';
  const testNote = b.test_amount ? `<p class="hint">Pagos de prueba: cada cobro es de ${q(b.test_amount)}, sin importar el plan.${b.sandbox ? ' Usa una tarjeta de prueba de Recurrente.' : ''}</p>` : '';
  const codeNote = b.code ? ` con el código <span class="mono">${esc(b.code)}</span>` : '';
  const siteDue = b.setup > 0 && !b.setup_paid;
  const payBtn = (kind, label, interval = 'month') => (isOwner && b.enabled ? `<button type="button" class="copy-btn" data-pay="${kind}" data-interval="${interval}">${esc(label)}</button>` : '');
  // The yearly payment: annual_months months for 12 (12 with a code).
  const yearly = b.annual > 0 ? payBtn('plan', `Pagar el año: ${q(b.annual)}`, 'year') : '';
  const yearlyNote = b.annual > 0 && b.enabled
    ? `<p class="hint">Pago anual: ${q(b.annual)} por 12 meses${b.code ? ' (con tu código no se suma el mes gratis)' : ` (pagas ${b.annual_months} meses)`}.</p>` : '';
  let body;
  switch (b.status) {
    case 'comped':
      body = `<p>${pill('Sin costo', 'status-proceso')} Tu cuenta no tiene costo${codeNote}. No hay nada que pagar.</p>`;
      break;
    case 'active':
      body = b.billing_interval === 'year'
        ? `<p>${pill('Al día', 'status-terminada')} Tu plan se cobra con tarjeta cada año: ${q(b.annual)}${codeNote}.</p>`
        : `<p>${pill('Al día', 'status-terminada')} Tu plan se cobra con tarjeta cada mes: ${q(b.monthly)}${codeNote}.</p>`;
      break;
    case 'failed':
      body = `<p>${pill('Pago pendiente', 'status-rechazada')} El último cobro de tu tarjeta no pasó. ${graceText(b)}</p>
        <p>${payBtn('plan', `Pagar ${q(b.monthly)} al mes con tarjeta`)} ${yearly}</p>${yearlyNote}`;
      break;
    default:
      body = `<p>Tu plan: <strong>${q(b.monthly)} al mes</strong>${codeNote}. ${b.enabled ? `Actívalo con tu tarjeta; el cobro se repite cada mes.${b.held ? ' Tu ERP, tu sitio y lo demás se preparan en cuanto se confirme el pago.' : ''}` : 'Todavía no cobramos: te avisaremos cuando puedas pagar aquí.'}</p>
        <p>${payBtn('plan', `Pagar ${q(b.monthly)} al mes`)} ${yearly}</p>${yearlyNote}`;
  }
  if (siteDue && b.status !== 'comped') {
    body += `<p style="margin-top:14px">Construcción de tu sitio web: <strong>${q(b.setup)}</strong>, una sola vez.</p>
      <p>${payBtn('setup', 'Pagar la construcción')}</p>`;
  }
  if (!isOwner && b.enabled && b.status !== 'active' && b.status !== 'comped') body += '<p class="hint">Solo el dueño de la cuenta puede pagar.</p>';
  return `<div class="card" id="pago">
    <h2>Tu pago${test}</h2>
    ${body}
    ${testNote}
    <p class="form-error" id="payError" role="alert" hidden></p>
  </div>`;
}

// Asks the API whether the checkout was paid (Recurrente can take a moment
// after the success message).
async function confirm(id, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await andrhoApi('/account/billing/confirm', { method: 'POST', body: JSON.stringify({ checkout_id: id }) });
    if (r.paid) return r;
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)));
  }
  return { paid: false };
}

function returnURL() {
  const u = new URL(window.location.href);
  u.searchParams.delete('pago');
  u.hash = '#/configuracion';
  return u.toString();
}

export async function openPayment(kind, onDone, interval = 'month') {
  const box = openDrawer(`
    <p class="eyebrow">Pago con tarjeta · Recurrente</p>
    <h1 class="drawer-title">${kind === 'setup' ? 'Construcción de tu sitio' : 'Activa tu plan'}</h1>
    <p class="loading-state" id="payState">Abriendo el pago…</p>
    <div id="payFrame"></div>
    <p class="hint" id="payAlt" hidden>¿No carga? <a href="#" target="_blank" rel="noopener" id="payLink">Abre el pago en otra pestaña</a> y vuelve aquí al terminar.</p>
  `);
  const state = box.querySelector('#payState');
  let ch;
  try {
    ch = await andrhoApi('/account/billing/checkout', { method: 'POST', body: JSON.stringify({ kind, interval, return_url: returnURL() }) });
  } catch (err) {
    state.className = 'form-error';
    state.textContent = err.message || 'No pudimos abrir el pago.';
    return;
  }
  localStorage.setItem(PENDING, ch.checkout_id);
  state.className = 'hint';
  const what = kind === 'setup' ? `${q(ch.setup)}, una sola vez` : ch.interval === 'year' ? `${q(ch.amount)} por el año` : `${q(ch.monthly)} al mes`;
  state.textContent = `${what}${ch.test ? ' (prueba)' : ''}. Tus datos de tarjeta van directo a Recurrente.`;
  box.querySelector('#payLink').href = ch.checkout_url;
  box.querySelector('#payAlt').hidden = false;
  const frame = document.createElement('iframe');
  frame.src = `${ch.checkout_url}${ch.checkout_url.includes('?') ? '&' : '?'}embed=true`;
  frame.allow = 'payment';
  frame.title = 'Pago con Recurrente';
  frame.style.cssText = 'width:100%;height:1000px;border:0;border-radius:12px;background:#fff';
  box.querySelector('#payFrame').appendChild(frame);

  const onMessage = async (e) => {
    if (e.origin !== RECURRENTE || !e.data || typeof e.data.type !== 'string') return;
    if (!document.body.contains(frame)) { window.removeEventListener('message', onMessage); return; }
    if (e.data.type === 'recurrente-plugin:payment-in-progress') {
      state.textContent = 'Procesando tu pago…';
    } else if (e.data.type === 'recurrente-plugin:payment-failed') {
      state.className = 'form-error';
      state.textContent = 'Tu tarjeta no pasó. Revisa los datos o prueba con otra.';
    } else if (e.data.type === 'recurrente-plugin:payment-success') {
      window.removeEventListener('message', onMessage);
      state.className = 'hint';
      state.textContent = 'Confirmando tu pago…';
      try {
        const r = await confirm(ch.checkout_id);
        if (r.paid) {
          localStorage.removeItem(PENDING);
          box.innerHTML = `<p class="eyebrow">Pago con tarjeta</p><h1 class="drawer-title">✓ Pago recibido</h1>
            <p>${kind === 'setup' ? 'La construcción de tu sitio está pagada.' : `Tu plan está activo. El cobro se repite cada ${ch.interval === 'year' ? 'año' : 'mes'} en tu tarjeta.`}</p>
            <button type="button" class="copy-btn" id="payClose">Listo</button>`;
          box.querySelector('#payClose').addEventListener('click', closeDrawer);
          onDone();
        } else {
          state.textContent = 'Recurrente aún no confirma el pago. En unos minutos se verá aquí; no lo intentes de nuevo.';
        }
      } catch (err) {
        state.className = 'form-error';
        state.textContent = err.message || 'No pudimos confirmar el pago.';
      }
    }
  };
  window.addEventListener('message', onMessage);
}

// Back from the checkout as its own page (?pago=ok): confirm it once.
export async function resumeReturnedPayment() {
  const u = new URL(window.location.href);
  const result = u.searchParams.get('pago');
  const id = localStorage.getItem(PENDING);
  if (!result) return null;
  u.searchParams.delete('pago');
  history.replaceState(null, '', u.toString());
  if (result !== 'ok' || !id) return null;
  try {
    const r = await confirm(id, 3);
    if (r.paid) localStorage.removeItem(PENDING);
    return r;
  } catch { return null; }
}

export function wireBilling(el, onDone) {
  el.querySelectorAll('[data-pay]').forEach((btn) => btn.addEventListener('click', () => openPayment(btn.dataset.pay, onDone, btn.dataset.interval)));
}
