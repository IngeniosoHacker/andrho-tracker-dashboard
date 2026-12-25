// "WhatsApp de tu negocio": the store connects its own number with Meta's
// Embedded Signup, and from then on its buyers (live sales, confirmations,
// CRM) get the store's name and number, never AndRho's.
//
// Flow (andrho-api internal/handlers/whatsapp_business.go):
//   GET  /whatsapp/business/signup-config -> app_id, config_id
//   Facebook's SDK: FB.login({config_id, response_type:'code', extras:{version:'v5'}})
//   window message WA_EMBEDDED_SIGNUP (FINISH / FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING)
//   POST /whatsapp/business/connect {code, event, phone_number_id, ...}
// The code lives 5 minutes: it goes to the API right away.
import { andrhoApi, esc, fmtDate } from '../core.js';

const QUALITY = { GREEN: ['Alta', 'status-terminada'], YELLOW: ['Media', 'status-sugerida'], RED: ['Baja', 'status-rechazada'] };
const NAME_STATUS = {
  APPROVED: 'aprobado', AVAILABLE_WITHOUT_REVIEW: 'aprobado', PENDING_REVIEW: 'en revisión de Meta',
  DECLINED: 'rechazado por Meta', EXPIRED: 'vencido', NONE: 'sin revisar'
};
const TEMPLATE_LABEL = { andrho_confirmar_apartado: 'Confirmación de apartado (lives)', andrho_aviso_pedido: 'Aviso de pedido' };
const TEMPLATE_STATUS = { APPROVED: ['Aprobada', 'status-terminada'], PENDING: ['En revisión', 'status-proceso'], REJECTED: ['Rechazada', 'status-rechazada'],
  PAUSED: ['Pausada', 'status-sugerida'], DISABLED: ['Desactivada', 'status-rechazada'], ERROR: ['Se reintenta', 'status-sugerida'] };

// The state of the store's number; null when the plan or AndRho don't have it.
export async function loadWhatsAppBusiness() {
  try { return await andrhoApi('/whatsapp/business'); } catch { return null; }
}

// Meta can't tell us if a number is on WhatsApp (personal) or WhatsApp
// Business, and Embedded Signup only takes Business numbers or new ones:
// the free move to WhatsApp Business is shown up front, and opened when the
// connection is cancelled or fails (the usual sign of a personal number).
function personalTip() {
  return `<details class="wa-tip" id="waPersonalTip">
    <summary>¿Tu WhatsApp es el normal (personal)? Pásalo gratis a WhatsApp Business</summary>
    <p>Meta solo conecta números de la app <strong>WhatsApp Business</strong> (o números nuevos). Cambiarte es gratis, conservas tu número y tus chats, y la sigues usando igual en tu celular:</p>
    <ol>
      <li>En WhatsApp, haz una copia de tus chats: <em>Ajustes › Chats › Copia de seguridad</em>.</li>
      <li>Descarga <strong>WhatsApp Business</strong> (gratis) en Play Store o App Store.</li>
      <li>Ábrela y confirma tu mismo número: te ofrece pasar tus chats.</li>
      <li>Vuelve aquí y toca <strong>Conectar mi WhatsApp</strong>; elige conectar tu app WhatsApp Business.</li>
    </ol>
  </details>`;
}

export function whatsappBusinessCard(st, canEdit) {
  if (!st) return '';
  const head = '<h2>WhatsApp de tu negocio <span class="hint">tus compradores ven tu nombre y tu número, no los de AndRho</span></h2>';
  if (!st.connected) {
    const job = st.job && st.job.status === 'en_proceso' ? `<p class="hint">Conectando… ${st.job.progress || 0}% · ${esc(st.job.detail)}</p>` : '';
    return `
      <div class="card" id="waBizCard">
        ${head}
        <p style="margin:0 0 8px"><strong>Conecta tu WhatsApp.</strong> Sin él, AndRho les escribe a tus compradores solo por Messenger.</p>
        <p class="hint" style="margin:0 0 12px">Puedes usar un número nuevo o el que ya tienes en la app WhatsApp Business (sigue funcionando en tu celular).
          Necesitas tu cuenta de Facebook y, para los mensajes de confirmación, un método de pago en tu cuenta de WhatsApp: Meta te cobra a ti esos mensajes.</p>
        ${job}
        ${personalTip()}
        ${!st.enabled ? '<p class="hint" style="margin:0">La conexión de WhatsApp se activa cuando Meta apruebe a AndRho. Te avisamos.</p>'
          : canEdit ? '<button type="button" class="primary-btn" id="waBizConnect">Conectar mi WhatsApp</button><p class="form-error" id="waBizError" hidden></p>'
          : '<p class="hint" style="margin:0">Pídele a un administrador de tu cuenta que lo conecte.</p>'}
      </div>`;
  }
  const n = st.number;
  const [ql, qc] = QUALITY[n.quality_rating] || ['Sin dato', ''];
  const tpls = st.templates || [];
  return `
    <div class="card" id="waBizCard">
      ${head}
      <dl class="detail-kv">
        <dt>Número</dt><dd class="mono">${esc(n.display_phone_number)}</dd>
        <dt>Nombre visible</dt><dd>${esc(n.verified_name || '—')} <span class="hint">· ${esc(NAME_STATUS[n.name_status] || n.name_status || 'sin dato')}</span></dd>
        <dt>Calidad</dt><dd><span class="status-pill ${qc}">${esc(ql)}</span></dd>
        <dt>En tu celular</dt><dd>${n.coexistence ? 'Sí: sigues usando la app WhatsApp Business' : 'No: el número es solo para AndRho y la API'}</dd>
        <dt>Conectado</dt><dd>${fmtDate(n.connected_at)}${n.checked_at ? ` · revisado ${fmtDate(n.checked_at)}` : ''}</dd>
      </dl>
      ${n.needs_payment ? `
        <p class="form-error" style="margin:12px 0">Falta el método de pago en tu cuenta de WhatsApp. Sin él no salen las confirmaciones fuera de las 24 horas.
          <a href="${esc(st.payment_link)}" target="_blank" rel="noopener">Agregarlo en WhatsApp Manager</a></p>` : ''}
      ${!n.name_approved && n.name_status ? '<p class="hint">Mientras Meta revisa tu nombre visible, tus compradores ven tu número.</p>' : ''}
      ${tpls.length ? `
        <p class="kpi-sub" style="margin:14px 0 6px">Mensajes de AndRho en tu cuenta (Meta los aprueba antes de usarlos):</p>
        <table><tbody>${tpls.map((t) => { const [l, c] = TEMPLATE_STATUS[t.status] || [t.status, '']; return `<tr><td>${esc(TEMPLATE_LABEL[t.name] || t.name)}</td>
          <td><span class="status-pill ${c}">${esc(l)}</span>${t.reason ? ` <span class="hint">${esc(t.reason)}</span>` : ''}</td></tr>`; }).join('')}</tbody></table>` : ''}
      ${canEdit ? `
        <div style="margin-top:14px;display:flex;gap:12px;align-items:center">
          <button type="button" class="copy-btn" id="waBizRefresh">Actualizar</button>
          <button type="button" class="danger-link" id="waBizDisconnect">Desconectar</button>
        </div>` : ''}
    </div>`;
}

// --- Facebook's SDK ---------------------------------------------------------------------

let sdk = null;
function loadSDK(appId, version) {
  if (sdk) return sdk;
  sdk = new Promise((resolve, reject) => {
    window.fbAsyncInit = () => {
      window.FB.init({ appId, autoLogAppEvents: true, xfbml: false, version });
      resolve(window.FB);
    };
    const s = document.createElement('script');
    s.src = 'https://connect.facebook.net/es_LA/sdk.js';
    s.async = true; s.defer = true; s.crossOrigin = 'anonymous';
    s.onerror = () => { sdk = null; reject(new Error('No se pudo cargar Facebook. Revisa tu conexión o desactiva el bloqueador.')); };
    document.head.appendChild(s);
  });
  return sdk;
}

// signup opens Embedded Signup and resolves with what the API needs.
function signup(FB, configId) {
  return new Promise((resolve, reject) => {
    let session = {};
    const onMessage = (event) => {
      if (!/(^|\.)facebook\.com$/.test(new URL(event.origin).hostname)) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      if (!data || data.type !== 'WA_EMBEDDED_SIGNUP') return;
      if (data.event === 'CANCEL') session = { cancelled: true };
      else if (data.event === 'ERROR') session = { error: (data.data && data.data.error_message) || 'Meta devolvió un error.' };
      else session = { event: data.event, ...(data.data || {}) };
    };
    window.addEventListener('message', onMessage);
    FB.login((res) => {
      window.removeEventListener('message', onMessage);
      const code = res && res.authResponse && res.authResponse.code;
      if (code) return resolve({ code, session });
      if (session.error) return reject(new Error(session.error));
      reject(new Error('cancelled'));
    }, { config_id: configId, response_type: 'code', override_default_response_type: true, extras: { version: 'v5' } });
  });
}

export function wireWhatsAppBusiness(el, rerender) {
  const btn = el.querySelector('#waBizConnect');
  if (btn) btn.addEventListener('click', async () => {
    const err = el.querySelector('#waBizError');
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = 'Abriendo Facebook…';
    try {
      const cfg = await andrhoApi('/whatsapp/business/signup-config');
      const FB = await loadSDK(cfg.app_id, cfg.graph_version);
      const { code, session } = await signup(FB, cfg.config_id);
      btn.textContent = 'Conectando tu WhatsApp…';
      await andrhoApi('/whatsapp/business/connect', { method: 'POST', body: JSON.stringify({
        code, event: session.event || '', phone_number_id: session.phone_number_id || '', waba_id: session.waba_id || '',
        messaging_account_ids: session.messaging_account_ids || [], business_id: session.business_id || '',
        is_on_biz_app: typeof session.is_on_biz_app === 'boolean' ? session.is_on_biz_app : null
      }) });
      rerender();
    } catch (e) {
      btn.disabled = false;
      btn.textContent = 'Conectar mi WhatsApp';
      const tip = el.querySelector('#waPersonalTip');
      if (tip) { tip.open = true; tip.classList.add('flash'); tip.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      if (e.message === 'cancelled') return;
      err.textContent = (e.data && e.data.message) || e.message || 'No pudimos conectar tu WhatsApp.';
      err.hidden = false;
    }
  });
  const refresh = el.querySelector('#waBizRefresh');
  if (refresh) refresh.addEventListener('click', async () => {
    refresh.disabled = true;
    try { await andrhoApi('/whatsapp/business/refresh', { method: 'POST' }); } catch {}
    rerender();
  });
  const off = el.querySelector('#waBizDisconnect');
  if (off) off.addEventListener('click', async () => {
    if (!confirm('¿Desconectar tu WhatsApp de AndRho? Tu número sigue siendo tuyo, pero AndRho deja de escribirles a tus compradores por WhatsApp.')) return;
    try { await andrhoApi('/whatsapp/business', { method: 'DELETE' }); } catch (e) { alert(e.message || 'No se pudo desconectar.'); }
    rerender();
  });
}
