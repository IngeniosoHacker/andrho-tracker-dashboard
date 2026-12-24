require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const pool = require('./config/db');
const apiRoutes = require('./routes/api');
const { siteArticlesRouter } = require('./lib/siteArticles');

if (!process.env.JWT_SECRET) {
  console.error('[server] JWT_SECRET is not set. Refusing to start: every /api/sites/* route ' +
    'depends on it to verify tokens issued by andrho-api. Set JWT_SECRET (same value ' +
    'andrho-api signs with) and try again.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

const allowed = (process.env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean);

// Public URL of andrho-api, injected into the analytics dashboard's HTML so
// its client-side JS knows where to call /auth/me, /auth/refresh and
// /auth/logout (see public/dashboard/index.html + app.js). Trailing slash(es)
// stripped -- Railway's "Generate Domain" output includes one, and left in,
// `${ANDRHO_API_URL}/auth/me` becomes a double-slash path that andrho-api's
// router 404s on before its CORS middleware ever runs, which the browser
// then reports as a plain network failure (see authApi.js for the client
// login.jsx/signup.jsx side of the same bug).
const ANDRHO_API_URL = (process.env.ANDRHO_API_URL || '').replace(/\/+$/, '');
const DASHBOARD_DIR = path.join(__dirname, '..', 'public', 'dashboard');
const dashboardIndexTemplate = fs.readFileSync(path.join(DASHBOARD_DIR, 'index.html'), 'utf8');

// The web tracker script (loaded by the landing/login/signup pages, see
// web/index.html) lives on its own Railway service and both loads from and
// reports events back to that origin. andrho-api (ANDRHO_API_URL) is where
// login/signup/dashboard auth calls go -- both need explicit CSP allowances.
const TRACKER_ORIGIN = 'https://webtracker-production-b8d7.up.railway.app';
if (!ANDRHO_API_URL) {
  console.warn('[server] ANDRHO_API_URL is not set. window.ANDRHO_API_URL will be "" and the CSP ' +
    'connect-src for login.html/signup.html/dashboard will NOT allow calls to andrho-api -- every ' +
    'login/signup/refresh attempt will fail client-side with "No se pudo conectar con el servidor" ' +
    'even if andrho-api itself is healthy. Set ANDRHO_API_URL to andrho-api\'s public Railway URL.');
}
let andrhoApiOrigin = null;
if (ANDRHO_API_URL) {
  let parsed;
  try {
    parsed = new URL(ANDRHO_API_URL);
  } catch (err) {
    console.error(`[server] ANDRHO_API_URL is not a valid URL: "${ANDRHO_API_URL}". It must be ` +
      'andrho-api\'s PUBLIC URL (e.g. https://andrho-api-production-xxxx.up.railway.app) -- browsers ' +
      'call this directly, so a Railway private-network hostname (*.railway.internal) will not work ' +
      'here even with a scheme prepended. Refusing to start.');
    process.exit(1);
  }
  // A syntactically valid URL can still be unreachable from the browser: a
  // Railway private-network hostname (e.g. https://andrho-api.railway.internal)
  // parses fine but only resolves *inside* Railway's internal network, never
  // from a user's browser. That mismatch is invisible here (this check runs
  // server-side) but shows up client-side as login.html/signup.html failing
  // every request with "No se pudo conectar con el servidor" -- catch it now
  // with an actionable message instead of a confusing runtime symptom.
  if (parsed.hostname.endsWith('.railway.internal')) {
    console.error(`[server] ANDRHO_API_URL ("${ANDRHO_API_URL}") is a Railway *private*-network ` +
      'hostname (*.railway.internal). It resolves fine service-to-service inside Railway, but ' +
      'login.html/signup.html/app.js call it directly from the user\'s browser, which cannot resolve ' +
      '.railway.internal at all -- every auth request will fail immediately with a network error. Use ' +
      'andrho-api\'s PUBLIC domain instead (Settings -> Networking -> Generate Domain on that service). ' +
      'Refusing to start.');
    process.exit(1);
  }
  andrhoApiOrigin = parsed.origin;
}

app.disable('x-powered-by');
app.set('trust proxy', true);
// Facebook's JavaScript SDK runs "Conectar mi WhatsApp" (Embedded Signup,
// public/dashboard/js/views/whatsapp_business.js): its script, its frames
// and its popup, which talks back with postMessage. The popup needs
// same-origin-allow-popups (helmet's default same-origin cuts it off).
const FACEBOOK = ['https://connect.facebook.net', 'https://www.facebook.com', 'https://web.facebook.com', 'https://*.facebook.com'];
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', TRACKER_ORIGIN, 'https://connect.facebook.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', ...FACEBOOK],
      // Recurrente's checkout, inside Configuración (public/dashboard/js/payments.js).
      frameSrc: ["'self'", ...FACEBOOK, 'https://app.recurrente.com'],
      connectSrc: ["'self'", TRACKER_ORIGIN, ...(andrhoApiOrigin ? [andrhoApiOrigin] : []), ...FACEBOOK, 'https://graph.facebook.com']
    }
  },
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  crossOriginResourcePolicy: false
}));
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowed.includes('*') || allowed.includes(origin)) return cb(null, true);
    return cb(new Error('Origin not allowed'));
  }
}));

// Articles uploaded from the dashboard, rendered into the built site
// (src/lib/siteArticles.js). Before express.static so /articulos/, the
// sitemap and llms.txt include them; built article pages are left to static.
app.use(siteArticlesRouter(express));

// The site's Markdown parser, shared with the dashboard's article editor.
app.get('/dashboard/js/markdown.js', (req, res) => {
  res.type('application/javascript').sendFile(path.join(__dirname, '..', 'web', 'src', 'lib', 'markdown.js'));
});

// The waiting list is gone: old links (shared ones, the game's "Reclamar mi
// X%" with its ?descuento=…&destruidos=…&partida=…) go to the signup, query
// string included.
app.get('/waitlist.html', (req, res) => {
  const qs = req.originalUrl.indexOf('?');
  res.redirect(301, '/signup.html' + (qs >= 0 ? req.originalUrl.slice(qs) : ''));
});

// Official landing (/, /login.html, /signup.html) -- built from web/ via
// `npm --prefix web run build` (see railway.json / README.md).
app.use(express.static(path.join(__dirname, '..', 'web', 'dist'), { maxAge: '5m' }));

// Analytics dashboard, now JWT-protected, lives under /dashboard/. Its
// index.html gets ANDRHO_API_URL injected server-side on every request
// (cheap: it's a small static string substitution, not a template engine).
app.get(['/dashboard', '/dashboard/'], (req, res) => {
  res.type('html').send(dashboardIndexTemplate.replace('__ANDRHO_API_URL__', ANDRHO_API_URL));
});
app.use('/dashboard', express.static(DASHBOARD_DIR, { maxAge: '5m', index: false }));

app.use('/api', apiRoutes);

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, postgres: true });
  } catch (e) {
    res.status(503).json({ ok: false, postgres: false });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'internal error' });
});

app.listen(PORT, () => {
  console.log(`[dashboard] listening on port ${PORT}`);
});
