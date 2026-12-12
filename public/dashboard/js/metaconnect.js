// "Conectar Meta" in the panel (andrho-api meta_connect.go): whether the
// business's Facebook is connected, the permissions missing, when the login
// stops working, and a single-use link (72 h) to connect from the phone or
// to send by WhatsApp or email during onboarding.
import { andrhoApi, esc, fmtDate, roleAtLeast } from './core.js';

const apiMsg = (err) => (err.data && err.data.message) || err.message;
const LINK = { valid: 'vigente', used: 'ya se usó', expired: 'venció', revoked: 'anulado' };

export async function renderMetaConnection(box, { onChange } = {}) {
  let c;
  try { c = await andrhoApi('/meta/connection'); } catch (err) { box.innerHTML = `<p class="hint">${esc(apiMsg(err))}</p>`; return; }
  const admin = roleAtLeast('admin');
  const page = (c.pages || []).find((p) => p.selected);
  const pills = [];
  if (c.connected) {
    pills.push(`<span class="status-pill status-terminada">Facebook conectado${page ? ': ' + esc(page.name) : ''}</span>`);
    if (page) pills.push(page.instagram ? '<span class="status-pill status-terminada">Instagram</span>'
      : '<span class="status-pill status-proceso" title="Liga tu cuenta profesional de Instagram a tu página en Meta Business Suite">Sin Instagram</span>');
    if (c.login === 'expiring') pills.push(`<span class="status-pill status-proceso">Vence el ${esc(fmtDate(new Date(c.expires_at)))}</span>`);
    if (c.login === 'expired') pills.push('<span class="status-pill status-rechazada">La conexión venció</span>');
  } else {
    pills.push('<span class="status-pill">Facebook sin conectar</span>');
  }
  const missing = c.missing || [];
  const link = c.link;
  box.innerHTML = `
    <div class="section-head"><div>${pills.join(' ')}</div>
      ${admin && c.meta_ready ? `<span class="meta-actions">
        <button type="button" class="${c.connected && !c.reconnect ? 'copy-btn' : 'primary-btn'}" data-here>${c.connected ? 'Reconectar' : 'Conectar aquí'}</button>
        <button type="button" class="copy-btn" data-share>Compartir enlace</button></span>` : ''}
    </div>
    ${!c.meta_ready ? '<p class="hint">La conexión con Facebook se activa cuando Meta apruebe a AndRho.</p>' : ''}
    ${c.connected && (c.pages || []).length > 1 ? `<p class="hint">${page ? 'AndRho publica en' : '<strong>Elige la página</strong> en la que AndRho publica:'}
      ${(c.pages || []).map((p) => p.selected
        ? `<span class="status-pill status-terminada">${esc(p.name)}</span>`
        : (admin ? `<button type="button" class="copy-btn" data-page="${esc(p.id)}">${esc(p.name)}</button>` : `<span class="status-pill">${esc(p.name)}</span>`)).join(' ')}</p>` : ''}
    ${c.connected && missing.length ? `<p class="hint"><strong>Faltan permisos:</strong> ${missing.map((m) => esc(m.title)).join(', ')}. Reconecta y acéptalos para que AndRho pueda hacerlo.</p>` : ''}
    ${link ? `<p class="hint">Último enlace para conectar: ${esc(LINK[link.status] || link.status)}${link.status === 'valid' ? ` hasta el ${esc(fmtDate(new Date(link.expires_at)))}${link.opened ? ' · ya lo abrieron' : ''}` : ''}.
      ${admin && link.status === 'valid' ? '<button type="button" class="link-btn" data-revoke>Anularlo</button>' : ''}</p>` : ''}
    <div data-linkbox></div>`;
  const on = (sel, fn) => { const b = box.querySelector(sel); if (b) b.addEventListener('click', fn); };
  on('[data-here]', async () => {
    try { const { url } = await andrhoApi('/social/meta/connect'); window.location = url; } catch (err) { alert(apiMsg(err)); }
  });
  box.querySelectorAll('[data-page]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    try {
      await andrhoApi('/meta/page', { method: 'PUT', body: JSON.stringify({ page_id: b.dataset.page }) });
      renderMetaConnection(box, { onChange });
      if (onChange) onChange();
    } catch (err) { alert(apiMsg(err)); b.disabled = false; }
  }));
  on('[data-revoke]', async () => {
    if (!confirm('¿Anular el enlace? Quien lo tenga ya no podrá conectar tu Facebook.')) return;
    try { await andrhoApi('/meta/links', { method: 'DELETE' }); renderMetaConnection(box, { onChange }); } catch (err) { alert(apiMsg(err)); }
  });
  on('[data-share]', async (e) => {
    e.target.disabled = true;
    try {
      const l = await andrhoApi('/meta/links', { method: 'POST', body: JSON.stringify({ via: 'copy' }) });
      box.querySelector('[data-linkbox]').innerHTML = `<div class="card meta-link">
        <p style="margin-top:0"><strong>Enlace para conectar Facebook.</strong> Ábrelo en tu teléfono o envíalo a quien administra tu página. Sirve una vez y vence el ${esc(fmtDate(new Date(l.expires_at)))}; los enlaces anteriores dejan de servir.</p>
        <input type="text" readonly value="${esc(l.url)}" data-url>
        <div class="form-actions">
          <button type="button" class="primary-btn" data-copy>Copiar</button>
          <a class="copy-btn" href="${esc(l.whatsapp_url)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
          <a class="copy-btn" href="${esc(l.mailto)}">Enviar por correo</a>
        </div></div>`;
      const copy = box.querySelector('[data-copy]');
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(l.url); copy.textContent = 'Copiado'; } catch { box.querySelector('[data-url]').select(); }
      });
    } catch (err) { alert(apiMsg(err)); }
    e.target.disabled = false;
    if (onChange) onChange();
  });
}
