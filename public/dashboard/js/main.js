// Dashboard shell: resolves the session, draws the left sidebar and routes
// #/<section>/<sub> to a view module (js/views/*.js). Every view renders
// into #view; the AndRho panel on the right (insights.js) follows along with
// the section's summary, notifications and suggestions.
import {
  session, getAccessToken, fetchMe, tryRefresh, clearTokensAndRedirect, logout,
  esc, isStaff, isSupervisor, hasFeature, ROLE_LABEL, closeDrawer, parseRoute, withPanel, andrhoApi
} from './core.js';
import { STAFF_NAV, FOOTER_NAV, ICONS, findNav, orderedNav } from './nav.js';
import { loadInsights } from './insights.js';
import { setupThemeToggle } from './theme.js';
import { setupErpButton } from './erpstatus.js';

import inicio from './views/inicio.js';
import web from './views/web.js';
import inventario from './views/inventario.js';
import clientes from './views/clientes.js';
import prospectos from './views/prospectos.js';
import sucursales from './views/sucursales.js';
import usuarios from './views/usuarios.js';
import resumen from './views/resumen.js';
import tokens from './views/tokens.js';
import creators from './views/creators.js';
import andrho from './views/andrho.js';
import clientesAndrho from './views/clientes-andrho.js';
import codigos from './views/codigos.js';
import configuracion from './views/configuracion.js';
import envivo from './views/envivo.js';
import facebook from './views/facebook.js';
import personal from './views/personal.js';
import pausa from './views/pausa.js';
import { setupLocate } from './locate.js';

const VIEWS = { inicio, envivo, facebook, personal, web, inventario, clientes, prospectos, sucursales, usuarios, resumen, tokens, configuracion, creators, andrho, 'clientes-andrho': clientesAndrho, codigos };

const els = {
  sidebar: document.getElementById('sidebar'),
  nav: document.getElementById('sideNav'),
  view: document.getElementById('view'),
  title: document.getElementById('viewTitle'),
  hint: document.getElementById('viewHint'),
  company: document.getElementById('companyName'),
  user: document.getElementById('userName'),
  role: document.getElementById('roleBadge'),
  logout: document.getElementById('logoutBtn'),
  menu: document.getElementById('menuBtn'),
  insightsToggle: document.getElementById('insightsToggle')
};

function navItem(n) {
  return `<a class="side-link" href="#/${n.key}" data-key="${n.key}">
    ${ICONS[n.icon || n.key] || ''}<span>${esc(n.label)}</span>
  </a>`;
}

// A failed charge past its grace: the panel shows only "Tu pago".
const paused = () => !!session.account.billingPaused && !isStaff();

function drawSidebar() {
  if (paused()) {
    els.nav.innerHTML = `<a class="side-link active" href="#/" aria-current="page">${ICONS.config || ''}<span>Tu pago</span></a>`;
    return;
  }
  if (isSupervisor()) {
    // Supervisors: only Personal (andrho-api lets them reach nothing else).
    els.nav.innerHTML = navItem(findNav('personal'));
    return;
  }
  const staff = STAFF_NAV.filter((n) => isStaff(n.staff));
  els.nav.innerHTML = `
    ${orderedNav(session.account.businessType).filter((n) => !n.feature || n.upsell || hasFeature(n.feature)).map(navItem).join('')}
    ${staff.length ? `<p class="side-group">AndRho</p>${staff.map(navItem).join('')}` : ''}
    <div class="side-spacer"></div>
    ${FOOTER_NAV.map(navItem).join('')}
  `;
}

function markActive(key) {
  els.nav.querySelectorAll('.side-link').forEach((a) => {
    const on = a.dataset.key === key;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let currentKey = null;
async function route() {
  if (paused()) {
    els.title.textContent = pausa.title;
    els.hint.textContent = pausa.hint;
    document.title = 'Tu pago · AndRho';
    currentKey = 'pausa';
    await withPanel(els.view, (el) => pausa.render(el));
    return;
  }
  let { key, sub } = parseRoute();
  const nav = findNav(key);
  if (!VIEWS[key] || !nav || (nav.staff && !isStaff(nav.staff)) || (nav.feature && !nav.upsell && !hasFeature(nav.feature))) {
    key = 'inicio'; sub = '';
  }
  if (isSupervisor() && key !== 'personal') { key = 'personal'; sub = ''; }
  const view = VIEWS[key];
  document.body.classList.remove('nav-open');
  closeDrawer();
  markActive(key);
  els.title.textContent = view.title;
  els.hint.textContent = view.hint || '';
  document.title = `${view.title} · AndRho`;

  // Same section, new sub-route: the view handles it (tabs) when it can.
  if (key === currentKey && view.onSubRoute) {
    view.onSubRoute(sub);
    return;
  }
  currentKey = key;
  els.view.innerHTML = '';
  document.getElementById('lastActivity').textContent = '';
  const navKey = findNav(key) || {};
  if (!isSupervisor() && !(navKey.upsell && !hasFeature(navKey.feature))) loadInsights(navKey.section || key, view.title);
  await withPanel(els.view, (el) => view.render(el, { key, sub }));
}

// During the grace after a failed charge: a notice over every section.
function showGraceNotice() {
  const days = session.account.billingDaysLeft;
  if (!days || paused() || isSupervisor()) return;
  const n = document.createElement('div');
  n.className = 'grace-notice';
  n.setAttribute('role', 'status');
  n.innerHTML = `<strong>El cobro de tu tarjeta no pasó.</strong>
    Te ${days === 1 ? 'queda 1 día' : `quedan ${days} días`} para pagar sin cargo extra; después tu panel queda en pausa (tu sitio, tu ERP y tus mensajes siguen).
    <a href="#/configuracion">Pagar ahora</a>`;
  els.view.before(n);
}

// My status in the sidebar, and a heartbeat so the team sees who's online.
async function setupPresence() {
  const sel = document.getElementById('myStatus');
  const dot = document.getElementById('statusDot');
  const paint = () => { dot.dataset.status = sel.value; };
  try {
    const { presence } = await andrhoApi('/account/presence');
    const mine = presence.find((p) => p.user_id === session.account.userId);
    if (mine) sel.value = mine.status;
  } catch {}
  paint();
  sel.addEventListener('change', async () => {
    paint();
    try { await andrhoApi('/account/me/status', { method: 'PATCH', body: JSON.stringify({ status: sel.value }) }); } catch {}
  });
  const beat = () => { if (!document.hidden) andrhoApi('/account/me/heartbeat', { method: 'POST' }).catch(() => {}); };
  beat();
  setInterval(beat, 60000);
}

async function boot() {
  if (!getAccessToken()) { window.location.href = '/login.html'; return; }
  try {
    session.account = await fetchMe();
  } catch (err) {
    if (err.status !== 401 || !(await tryRefresh())) { clearTokensAndRedirect('/login.html'); return; }
    try { session.account = await fetchMe(); } catch { clearTokensAndRedirect('/login.html'); return; }
  }

  const a = session.account;
  els.company.textContent = a.companyName || 'Tu empresa';
  els.user.textContent = a.displayName || a.email;
  // The sidebar tag: the owner reads "Admin" (they administer the account); the
  // team tables keep "Dueño" to tell them from the other admins.
  if (a.role) { els.role.textContent = a.role === 'owner' || a.role === 'admin' ? 'Admin' : ROLE_LABEL[a.role] || a.role; els.role.hidden = false; }

  drawSidebar();
  showGraceNotice();
  if (paused()) {
    document.body.classList.add('billing-paused');
    // Only "Tu pago": no search, insights or team status. The ERP keeps
    // running (and its button), like the site and the buyers' messages.
    for (const id of ['locate', 'insightsToggle', 'myStatus', 'statusDot']) {
      const node = document.getElementById(id);
      if (node) node.hidden = true;
    }
    if (!isSupervisor()) setupErpButton(document.getElementById('erpLaunch'));
    await route();
    return;
  }
  if (isSupervisor()) {
    // Nothing of the ERP, the team or the insights: only their sites.
    for (const id of ['erpLaunch', 'locate', 'insightsToggle', 'myStatus', 'statusDot']) {
      const node = document.getElementById(id);
      if (node) node.hidden = true;
    }
    window.addEventListener('hashchange', route);
    await route();
    return;
  }
  setupPresence();
  setupErpButton(document.getElementById('erpLaunch'));
  setupLocate(document.getElementById('locate'));
  // A Creator (not an admin) lands on their tasks.
  if (!window.location.hash && a.staffRole === 'creator') history.replaceState(null, '', '#/creators');
  window.addEventListener('hashchange', route);
  await route();
}

els.logout.addEventListener('click', logout);
els.menu.addEventListener('click', () => document.body.classList.toggle('nav-open'));
els.insightsToggle.addEventListener('click', () => document.body.classList.toggle('insights-open'));
// Charts take their colors when drawn, so a theme change redraws the view.
setupThemeToggle(document.getElementById('themeToggle'), () => { currentKey = null; route(); });
// A view asks to be drawn again (e.g. the ERP became ready: views/erp.js).
window.addEventListener('andrho:reload', () => { currentKey = null; route(); });
// Plan, type of business or a feature changed (Configuración): read the
// account again, so the sidebar shows only what it has.
window.addEventListener('andrho:refresh-me', () => {
  drawSidebar();
  markActive(currentKey);
});
// The type of business changed (Configuración): new sidebar order.
window.addEventListener('andrho:business-type', (e) => {
  session.account.businessType = e.detail || '';
  drawSidebar();
  markActive(currentKey);
});
document.getElementById('drawerClose').addEventListener('click', closeDrawer);
document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
document.getElementById('navBackdrop').addEventListener('click', () => document.body.classList.remove('nav-open'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeDrawer(); document.body.classList.remove('nav-open', 'insights-open'); }
});

boot();
