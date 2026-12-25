# andrho-tracker-dashboard

This Express service now serves three things:

- **`/`** — the official AndRho marketing landing page (built from `web/`, a
  Vite + React + Tailwind v4 app ported from the `andrho` repo).
- **`/waitlist.html`** — gone: redirects to `/signup.html` (query string kept,
  so the game's "Reclamar mi X%" links still work).
- **`/login.html`** and **`/signup.html`** — real account auth, backed by
  [`andrho-api`](../andrho-api) (a separate Go service that owns accounts and
  issues JWTs).
- **`/dashboard/`** — the read-only analytics dashboard for
  [`analytics-tracker`](../analytics-tracker) (formerly served at `/`). It
  connects **directly to the same PostgreSQL database** (read-only queries)
  and shows one client's own data: overview, sessions, navigation paths,
  pages, traffic/keywords, geo, AI visibility, and the minigame experiment.

This is a **separate Railway service** from `analytics-tracker` — it doesn't
touch Redis, doesn't ingest tracking data, and never writes to the
`sessions`/`pageviews` tables. The only writes it performs are to
`ai_visibility_goals` (setting a monthly AI-crawler target) and to the SEO
tables (`seo_settings`, `seo_keywords`, `seo_keyword_metrics`,
`seo_api_cache`, `seo_api_usage`), all dashboard-owned features whose schema
WebTracker migrates.
this is bassically the final product interface

> **¿Eres nuevo en el proyecto?** Empieza por [`docs/CONTINUAR.md`](docs/CONTINUAR.md) (cómo continuar, sin saber nada) y [`docs/PROMPTS.md`](docs/PROMPTS.md) (prompts para seguir con Claude Code).

> Mapa de todo el ecosistema (oferta, planes, repositorios, infraestructura, flujos de registro, ERP, sitios y venta en vivo): [`docs/ecosistema.md`](docs/ecosistema.md).

---

## 1. Access model: real accounts, one site_id per account

The old "know the site_id, no password" gate is gone. Access now works like this:

1. A user creates an account at `/signup.html` (email, password, company name)
   or logs in at `/login.html`. Both pages call `andrho-api`'s `/auth/signup`
   and `/auth/login` directly (client-side, via `VITE_ANDRHO_API_URL`).
2. `andrho-api` issues a short-lived **access token** and a longer-lived
   **refresh token** (both JWTs, HS256). The browser stores them in
   `localStorage` under `andrho_access_token` / `andrho_refresh_token` and is
   redirected to `/dashboard/`.
3. `public/dashboard/js/main.js` reads the access token on load, calls
   `GET {ANDRHO_API_URL}/auth/me` to resolve the account (email, company name,
   and — critically — the account's `site_id`), and renders a single-site
   dashboard for that account. No "add another site" flow.
4. If `/auth/me` returns 401 (expired access token), the dashboard tries
   `POST {ANDRHO_API_URL}/auth/refresh` once with the refresh token. If that
   also fails, both tokens are cleared and the user is sent back to
   `/login.html`.
5. Every dashboard API call (`/api/sites/:siteId/*`) sends
   `Authorization: Bearer <access_token>`. The Express backend verifies the
   JWT with `JWT_SECRET` (the same secret `andrho-api` signs with) and checks
   that the token's `site_id` matches the `:siteId` in the URL — a mismatch is
   a `403`, not just a client-side inconvenience.
6. "Cerrar sesión" calls `POST {ANDRHO_API_URL}/auth/logout` with the refresh
   token, clears `localStorage`, and redirects to `/`.

The JWT payload contract (owned by `andrho-api`, mirrored here in
`src/middleware/auth.js`) is:

```json
{ "sub": "<account id>", "email": "...", "site_id": "...", "company_name": "...", "iat": 0, "exp": 0 }
```

**`site_id` vs. the account's database id:** `sub`/the account row's `id`
column is an internal UUID (the primary key) and is never exposed to the
tracker script or to the site the customer embeds it on. The value that
*does* get embedded publicly — as `data-site-id` on the WebTracker
`<script>` tag — is `site_id`, a separate slug `andrho-api` generates at
signup (`auth.GenerateSiteID`, from the company name + a random suffix on
collision; see that repo's `internal/auth/siteid.go`) and stores on the
`accounts` row alongside, not instead of, the UUID `id`. It's already
returned by `/auth/me` and carried in the JWT (`site_id` above), so it's
deliberately fine to publish — it names which site's data a hit belongs to,
nothing about the account. The dashboard's Overview tab (`panel-overview`,
see `public/dashboard/js/views/web.js`) surfaces this `site_id`
plus the exact `<!-- TRACKER -->` embed snippet (with that account's real id
in place of a hardcoded one) so customers don't have to go dig it out of a
network request.

**Removed as part of this change:** the unauthenticated `GET /api/sites`
(listed every client's site — a security hole) and `GET /api/sites/:siteId/verify`
(the old login screen's existence check). Neither is used anywhere anymore.

---

## 2. Project layout

```
web/                    Vite + React + Tailwind v4 app: landing + login + signup
  index.html            AndRho landing: a scroll-driven stage (white hero that
                         folds into the navbar, then section "windows" over a
                         space wallpaper -- timeline in src/lib/landing.js),
                         then the full-bleed asteroids mini-game and footer.
                         main.jsx picks the view per visitor (src/lib/visitor.js):
                         the full landing the first time, ShortLanding.jsx when
                         they come back without signing up, WelcomeBack.jsx once
                         they did (?vista=completa|corta|bienvenida forces one)
  login.html            -> src/login.jsx
  signup.html           -> src/signup.jsx: the signup with setup (lib/signup.js).
                         Quick (a paragraph, read by andrho-api's Analyzer)
                         or custom (src/lib/survey.js), then the three
                         packages (modules can be unchecked), the brand
                         ("Cuéntanos de tu marca": essence, logo) and the
                         account -> POST /auth/register, which provisions
                         the ERP, WhatsApp and the website. Every
                         "Continuar" on the site leads here; arriving from a
                         won game it also claims the discount (stored with the
                         account, plus the game's `game_registration` event)
  src/                  components (landing/ = stage, header, window chrome)
  dist/                 build output (gitignored), served at "/" by src/server.js

public/dashboard/       the analytics dashboard (formerly public/), now served
                         under /dashboard/ and gated by JWT instead of site_id
  index.html            three columns: sections sidebar | current view |
                         AndRho panel. Gets `window.ANDRHO_API_URL` injected
                         server-side.
  js/main.js            boot (JWT auth flow) + hash router: #/<section>/<tab>
  js/core.js            session, the two backends (siteApi -> /api/sites/:id,
                         andrhoApi -> andrho-api), formatting, drawer, charts
  js/nav.js             sidebar sections: Inicio, Web, Social, Inventario,
                         Clientes, Prospectos, Sucursales, Usuarios, Resumen
                         (+ AndRho staff: Tokens Usage) and Configuración
  js/insights.js        right panel: summary/notifications on top,
                         suggestions to accept or reject below, reloaded on
                         every section change
  js/views/*.js         one module per section: { title, hint, render(el, route) }
  styles.css

src/
  server.js             serves web/dist/ at "/", public/dashboard/ at "/dashboard",
                         mounts /api, fails fast if JWT_SECRET is unset
  middleware/auth.js     verifies andrho-api's JWTs, attaches req.account
  routes/api.js          all /sites/:siteId/* routes require auth + site match
  config/db.js           pg pool (unchanged)
```

### SEO / GEO (search + AI search)

The landing is client-rendered, and most AI crawlers don't run JavaScript, so
`web/src/lib/seo.js` is the single source for the searchable content: the
meta tags, Open Graph, JSON-LD (Organization, WebSite, SoftwareApplication,
FAQPage) and a static semantic copy of the page are injected into
`index.html` at build time by `landingSeo()` in `web/vite.config.js`. The
visible FAQ in the footer reads the same data, so the FAQPage schema always
matches the page. `web/public/` also ships `robots.txt` (AI crawlers
allowed, `/dashboard/` blocked), `sitemap.xml`, `llms.txt` and the OG image.
Canonical domain: `https://andrho.com`.

The dashboard's **Visibilidad IA** tab has the product-side counterpart:
`GET /api/sites/:siteId/seo-audit` (`src/lib/seoAudit.js`) audits the
customer's public site the way a crawler without JavaScript sees it — title,
description, h1, canonical, Open Graph, JSON-LD, words readable without JS,
robots.txt access for Google/Bing and each AI crawler, sitemap, llms.txt —
and scores it. The origin comes from the site's own tracked sessions, never
from the request; every fetch is SSRF-guarded (public IPs only, ports 80/443,
redirects re-checked, 6 s / 1 MB caps) and results are cached 15 min.

### SEO tools: Keywords, Posiciones, Competencia, Auditoría

Web has four SEO tabs, the feature set of
[OpenSEO](https://github.com/every-app/open-seo) (MIT) ported onto the
tracker's own data. Paid data comes from DataForSEO through
`src/lib/dataforseo.js` (same file as WebTracker's; keep them in sync):
cached in `seo_api_cache` (a week for research, a day for the domain
overview), every call's cost logged in `seo_api_usage`, and capped per site by
`seo_settings.monthly_budget_usd` (default US$5; only the owner can raise it,
to US$50 max).

Routes (`src/routes/seo.js`, all under `/api/sites/:siteId`, editor+ to write):

| Route | What |
|---|---|
| `GET/PUT /seo/settings` | Domain (suggested from tracked visits), market, device, competitors; this month's spend. |
| `GET /seo/suggestions[?refresh=1]` | The keyword suggestions (below). |
| `GET /seo/research?q=` | Keyword suggestions + related keywords for a phrase, interleaved. |
| `GET/POST /seo/keywords`, `DELETE /seo/keywords/:id` | Rank tracking: tracked keywords with their last/previous/best position and 90-day history. Positions are checked by WebTracker's `rankWorker`. |
| `GET /seo/competition` | Domain overview, competitors (yours or detected), comparison, backlinks, referring domains. |
| `GET /seo/gap?competitor=` | Keywords the competitor ranks top-20 for and you don't. |
| `GET /seo/pages` | On-page audit of every tracked page from `pageviews.seo_meta` (no paid data). |

**How keywords are suggested** (`src/lib/seoSuggest.js`, `src/lib/seoText.js`):
candidates come from keywords the domain already ranks 4–20 for ("casi en
primera página"), the gap with up to two competitors, keyword ideas seeded
with the site's own key phrases (TF-IDF over the page text the tracker
stores), and searches visitors actually typed. Each one is scored by the
extra monthly visits it can bring (volume × CTR gain from its position to a
reachable one, discounted by difficulty, weighted by intent and by how well it
fits the site's content), gets the page that should rank for it, and concrete
actions checked against that page's real title, h1, meta description and
text. One page gets one main keyword; the rest get a section, or a new page.
Without DataForSEO it still runs on the tracker's data alone.

### Articles

Two sources, one look:

- **Built articles** (`web/src/lib/articles.js` → `ARTICLES`), each with its
  own `web/articulos/<slug>.html`, static HTML injected at build time.
- **Uploaded articles**: written or uploaded as `.md` in the dashboard's
  **Web > Artículos** tab, stored by andrho-api (`/articles`) as Markdown.
  `src/lib/siteArticles.js` reads the published ones
  (`GET /public/sites/$ARTICLES_SITE_ID/articles`) and renders them into the
  built site per request: `/articulos/<slug>.html` from
  `web/articulos/plantilla.html` (head, crawler copy and the article as
  `#article-data` JSON), the `/articulos/` index, `sitemap.xml` and
  `llms.txt`. Built pages always win on the same slug. Without this server
  (a static host), the React pages still fetch them from andrho-api.

`web/src/lib/markdown.js` (Markdown ⇄ article blocks, front matter) is
shared by the site, this server and the dashboard's editor preview
(served as `/dashboard/js/markdown.js`).

The tab's numbers come from `POST /api/sites/:siteId/content-performance`
(`src/lib/contentPerformance.js`): per article, pageviews, visitors, time,
average scroll, share read to the end (≥90%), how far readers get (each 10%),
entrances (organic, AI assistants, referrals), the search queries behind
them, AI-crawler reads by bot, and daily views. **Cannibalization** flags a
search query that brought visitors to two or more articles (severity by how
evenly the clicks split) and target keywords declared by more than one
article.

---

## 3. Environment variables

Root `.env` (Express backend) — see `.env.example`:

| Var | Purpose |
|---|---|
| `PORT` | HTTP port (default 3000) |
| `DATABASE_URL` | same Postgres `analytics-tracker` uses |
| `ALLOWED_ORIGINS` | CORS allowlist for `/api/*` |
| `JWT_SECRET` | **must match** the secret `andrho-api` signs JWTs with. The server refuses to start without it. |
| `ANDRHO_API_URL` | public/local URL of `andrho-api`. Injected into `public/dashboard/index.html` as `window.ANDRHO_API_URL`, and used to build the CSP `connect-src` allowance. Also where the server reads the uploaded articles. |
| `ARTICLES_SITE_ID` | site id whose uploaded articles are rendered into `/articulos/` (default `andrho`, AndRho's own site). |
| `DATAFORSEO_API_KEY` | DataForSEO "Base64" credentials for the SEO tabs. Without it, Keywords works from tracker data only and the rest say so. |
| `DATAFORSEO_BASE_URL` | Optional; `https://sandbox.dataforseo.com` for free fake data. |
| `SEO_MAX_TRACKED_KEYWORDS` | Max keywords a site can track (default 100). |

> **"WhatsApp de tu negocio"** (Configuración, `public/dashboard/js/views/whatsapp_business.js`)
> loads Facebook's JavaScript SDK and opens Meta's Embedded Signup in a popup. The CSP in
> `src/server.js` allows `connect.facebook.net` and `*.facebook.com`, and the
> `Cross-Origin-Opener-Policy` is `same-origin-allow-popups`: with helmet's default
> (`same-origin`) the popup can't talk back and the connection silently never finishes.
> The dashboard's domain must also be in the Meta app's "Allowed domains" for the JavaScript SDK.

`web/.env` (Vite build-time) — see `web/.env.example`:

| Var | Purpose |
|---|---|
| `VITE_ANDRHO_API_URL` | where `login.html`/`signup.html` call `/auth/login`, `/auth/signup` |

> **Both of the above must be `andrho-api`'s PUBLIC Railway URL, never its
> `*.railway.internal` private hostname.** `ANDRHO_API_URL` and
> `VITE_ANDRHO_API_URL` are both consumed by code that runs *in the user's
> browser* (login.jsx/signup.jsx's fetch calls, and the CSP `connect-src`
> header this server sets on every response) — a private-network hostname
> resolves fine service-to-service inside Railway but is unreachable from a
> browser. That specific misconfiguration is the most common cause of
> "No se pudo conectar con el servidor. Intenta de nuevo en un momento." on
> `/login.html`/`/signup.html`: the request never leaves the browser (DNS
> failure or a CSP violation), so `andrho-api`'s own logs stay empty and its
> health check stays green, which makes it look like nothing is wrong
> server-side. Both `src/server.js` (at startup) and `web/vite.config.js` (at
> build time) now refuse to start/build if either var contains
> `.railway.internal`, and `web/src/lib/authApi.js` logs the exact URL it
> tried and the underlying browser error to the console on every failure —
> check devtools' Console/Network tabs first (a CORS or CSP rejection prints
> there even though `fetch()` itself just reports a generic network error).

---

## 4. Running locally

You need `andrho-api` running locally too (it owns accounts/JWTs) — see that
repo's own README. Then:

```bash
# 1. Backend
cp .env.example .env
# point DATABASE_URL at a Postgres with analytics-tracker's schema,
# set JWT_SECRET to the same value andrho-api uses locally,
# set ANDRHO_API_URL to andrho-api's local URL (e.g. http://localhost:8080)
npm install

# 2. Landing/login/signup (built once, served statically by Express)
cp web/.env.example web/.env
# point VITE_ANDRHO_API_URL at the same andrho-api URL
npm --prefix web install
npm --prefix web run build

# 3. Run
npm start
# open http://localhost:3000            -> landing
# open http://localhost:3000/login.html -> login
# open http://localhost:3000/dashboard/ -> analytics (requires a logged-in account)
```

During frontend development you can also run `npm --prefix web run dev` for
hot-reload (Vite dev server), then rebuild (`npm --prefix web run build`)
before relying on Express to serve the production bundle.

---

## 5. Deployment on Railway (same project as analytics-tracker)

1. Add this as a **new service in the same Railway project** where
   `analytics-tracker` and its Postgres/Redis plugins already live, and where
   `andrho-api` is deployed.
2. Set the environment variables from §3 above. `DATABASE_URL` should
   reference the **same Postgres service** analytics-tracker uses
   (`${{Postgres.DATABASE_URL}}`); `ANDRHO_API_URL` should point at
   `andrho-api`'s Railway URL.
3. `nixpacks.toml` installs (`npm ci` + `npm --prefix web ci`) and builds
   (`npm --prefix web run build`) in separate Nixpacks phases before
   `node src/server.js` starts, so `web/dist/` always exists in production
   (kept as two phases rather than one `railway.json` `buildCommand` to avoid
   an `npm ci`-vs-cache-mount `EBUSY` failure — see the commit that added this
   file). `VITE_ANDRHO_API_URL` must be set as a **build-time** env var
   (Vite inlines it at build time, not at runtime) for the build to point
   login/signup at the right `andrho-api` URL.
4. This service never runs migrations — it assumes `analytics-tracker` has
   already created the schema.
5. Generate a public domain for this service (**Settings → Networking →
   Generate Domain**).

---

## 6. Architecture note: why connect directly to Postgres instead of calling analytics-tracker's API

`analytics-tracker` already exposes very similar `/api/*` read endpoints. This
dashboard duplicates that logic against the database directly (in
`src/routes/api.js`) rather than proxying through the tracker's API, for two
reasons: it keeps this service independently deployable/scalable without a
hard runtime dependency on the tracker service being reachable, and it lets
the dashboard evolve its own queries (e.g. the `/overview` KPI endpoint)
without needing to change the tracker's API surface. The trade-off is that
both projects now own similar SQL — if you change the schema, update both
`analytics-tracker/src/db/schema.sql` and the queries in this project's
`src/routes/api.js`.

---

## 7. Known limitations / possible next steps

- `andrho-api`'s exact `/auth/me`, `/auth/refresh`, `/auth/logout` response
  shapes were assumed (see `public/dashboard/js/core.js` and `web/src/lib/authApi.js`)
  based on the JWT contract in §1 — verify against `andrho-api`'s actual
  implementation once both services are deployed together and adjust if the
  field names differ (`account_id` vs `id`, etc).
- Read queries run directly against the same Postgres analytics-tracker
  writes to; at high traffic volumes consider a read replica so dashboard
  queries never compete with the ingestion path.
- No CSV/export functionality yet on the sessions/pages tables.
- No password reset / email verification flow yet — that lives entirely in
  `andrho-api`'s scope.
