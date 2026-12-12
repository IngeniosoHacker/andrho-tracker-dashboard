# AndRho — mapa del ecosistema

> Recuperado el 2026-12-12 del README de `andrho@20f302b` (última versión antes
> de que `andrho` pasara a ser una copia completa de este repositorio). Vive
> aquí para que sobreviva a cada copia. El texto original sigue abajo; lo que
> cambió desde entonces está en este recuadro y manda sobre el original.

## Cambios desde el 2026-11-27

- **Este repositorio es producción.** `andrho` (andrho.com) ya no es el sitio
  con nginx: es una copia exacta de `andrho-tracker-dashboard` (servidor Node,
  `/`, `/dashboard/`, `/signup.html`), con la base de WebTracker y andrho-api
  como backend. Las secciones 8 y 9 de abajo describen el modelo viejo.
- **Páginas legales para Meta:** `/privacidad/`, `/terminos/`,
  `/eliminar-datos/` y el pie con los datos del RTU (fuente única: `LEGAL` en
  `web/src/lib/seo.js`). andrho-api tiene los callbacks de borrado de datos y
  desautorización.
- **Venta en vivo, diseño mixto:** el dueño opera el live desde el panel; el
  personal prepara y despacha en Odoo (`andrho_live_sale` 19.0.1.2.0:
  Reservas y estado Enviada). En el panel, Envíos solo muestra el estado.
- **Facebook e Instagram desde el ERP** (en ramas, sin merge): sugerencias
  (stock sin rotación → publicar, productos nuevos → catálogo, mejor día/hora/
  formato, Marketplace asistido), publicar o programar en la página e
  Instagram, catálogo sincronizado y módulo Odoo `andrho_social`. Plataforma:
  20 publicaciones al mes; ilimitadas desde Despegue; bloqueado en Base.
- **Tipo de negocio "Vende en redes"** (clave `en_vivo`). El registro lo
  asigna cuando el negocio vende por redes y tiene página de Facebook o
  Instagram, o cuando su descripción habla de lives, Marketplace o "por
  redes" (`business.ClassifyAnswers`).
- **Recomendación de plan:** la encuesta suma la señal "vende por Facebook e
  Instagram"; si el presupuesto deja al negocio en un plan sin Facebook e
  Instagram y puede estirarse al primero que los tiene, se recomienda ese
  (`socialFloor` en andrho-api); si no, el motivo dice dónde empiezan.
- **Conectar Meta:** enlace de un solo uso (72 h), página `/conectar/meta`,
  estado de la conexión en el panel y paso opcional en el registro. El
  trabajo de aprovisionamiento "Facebook e Instagram" ahora espera al dueño
  (`esperando_cliente`) y queda listo al elegir la página; ya no espera la
  aprobación de Tech Provider.
- **ERPs en el VPS (revisado 2026-12-12):** `andrho`, `servitec` y
  `prueba-vps` corren `andrho-odoo:19.0` (2026-11-19) con `andrho_core`
  19.0.1.1.0; ninguno tiene `andrho_live_sale` instalado. Ojo: los módulos
  vienen en la imagen (`/mnt/extra-addons`, volumen anónimo), así que para
  llevar una versión nueva hay que reconstruir la imagen y **recrear** el
  contenedor (reiniciarlo no basta), y después correr `-u` en su base.

---

> **Private / internal.** This README maps the whole AndRho ecosystem: what we
> sell, how the repositories fit together and where everything runs. It holds
> **no secrets**, only where each one lives. Keep this repository private.
>
> Last reviewed: 12 November 2026.

**"Conecta y entiende tu negocio."** AndRho is a data platform for Guatemalan
SMEs (pymes). It gives every business a managed ERP, unifies the data from the
ERP, sales, inventory, website and social media, analyses it with statistical
models (Go + R), and uses AI (Claude) only to explain the results in plain
Spanish. **Nothing runs without the owner's approval**: AndRho suggests, the
owner accepts, and the action is executed by AndRho itself or by a human
**Creator**.

This repository (`andrho`) is the **production website**, `andrho.com`. The
rest of the product lives in sibling repositories, described below.

---

## Contents

1. [What we offer](#1-what-we-offer)
2. [Repositories](#2-repositories)
3. [Infrastructure](#3-infrastructure)
4. [Domains and DNS](#4-domains-and-dns)
5. [The VPS in detail](#5-the-vps-in-detail)
6. [Key flows](#6-key-flows)
7. [Data and trust boundaries](#7-data-and-trust-boundaries)
8. [Deploying](#8-deploying)
9. [This repository](#9-this-repository)
10. [Status, pending work and risks](#10-status-pending-work-and-risks)
11. [Where the rest of the documentation lives](#11-where-the-rest-of-the-documentation-lives)

---

## 1. What we offer

### The idea

Small businesses pay for many disconnected tools and can't afford a data
department. AndRho splits the work into two sides:

- **Operative:** staff work in the ERP (Odoo, branded as *AndRho ERP*) and
  talk over WhatsApp.
- **Administrative:** the owner uses the AndRho panel. AndRho reads the ERP,
  the website and the social networks, finds what matters and proposes
  concrete decisions.

```mermaid
flowchart LR
    M["1 · Monitor<br/>models watch ERP, web and social"] --> A["2 · Analyse<br/>real statistics: trends, demand,<br/>prices, inventory (Go + R)"]
    A --> S["3 · Suggest<br/>Claude turns findings into plain words<br/>(never computes numbers)"]
    S --> O{"4 · Owner accepts?<br/>can add notes"}
    O -- yes --> E["5 · Execute<br/>AndRho itself (e.g. install an Odoo app)<br/>or a matched human Creator"]
    O -- no --> X["Discarded<br/>(Creator task cancelled)"]
    E --> M
```

No autonomous AI agents: the AI translates numbers into language and free text
into structured data. It never invents figures or promises results.

### Products and services

| Area | What the customer gets | Status |
|---|---|---|
| **Managed ERP** | Own Odoo 19 Community instance at `<site_id>.erp.andrho.com`, inventory as base plus the apps its modules and business type need (POS, purchase, accounting, MRP, CRM, calendar, HR, delivery, expiry). Single sign-on from the panel, AndRho branding, no Odoo login. | Live |
| **AndRho panel** (`/dashboard/`) | Inicio, Web, Social, Inventario, Clientes, Prospectos, Sucursales, Usuarios, Resumen, En vivo; suggestions and "¿Por qué?" explanations in every section; team presence and roles. | Live (some sections in progress) |
| **Web analytics & AI visibility** | Own tracker: sessions, click paths, scroll time, geography, search keywords, AI crawlers and AI referrals (ChatGPT, Perplexity…), monthly AI goal. | Live |
| **SEO** (OpenSEO features rebuilt) | Keyword suggestions with page changes, daily Google rank tracking, competitors, backlinks, per-page audit. Data from DataForSEO (capped ~US$5/client/month). | Built, untested with real data |
| **Client websites** | `<name>.web.andrho.com`, built by Creators from a template, per-client SEO (sitemap, canonical, Search Console, `LocalBusiness` per branch). Basic / store / pro. Own domains prepared. | Built, first real provisioning pending |
| **Venta en vivo** | Sell during Facebook lives: comments reserve items, Messenger confirmation, stock reservation and shipping cards in the ERP, unsold-item posts. | Built, waiting on Meta approval for real buyers |
| **TikTok live sales** | The same reserve-by-comment flow for TikTok lives: a "live watcher" reads the comments, the buyer is confirmed over the store's own WhatsApp. See [6.7](#67-tiktok-live-sales-design). | Designed, not built |
| **Data migration (ETL)** | Import products/customers from the previous system (CSV/Excel) into Odoo with dry run and report. | Live |
| **Creators marketplace** | Real designers/developers receive tasks from accepted suggestions, matched by skill, availability, load, punctuality and history with the client. | Live |
| **WhatsApp** | Alerts/reports and, in higher plans, a control channel where plain messages are commands interpreted by Claude with the user's role permissions. | Designed, waiting on Meta Tech Provider |
| **Notices** | "Tu ERP está listo" by email (mailcow) and browser push (VAPID). | Built, needs SMTP/VAPID vars |
| **Also sold** | Social media management, Odoo implementation, hardware (POS, readers, printers, sensors). | Service |

Business types (`andrho-api/internal/business`) shape the ERP, the panel's
menu order, what Inicio summarises and the site's structure: **servicios**,
**restaurantes**, **ventas** and **en vivo**.

### Plans

Source of truth: `andrho-api/internal/plans` (prices in quetzales per month).
The landing reads them from `GET /plans`. **Every plan is free during the
beta** (`PAYMENTS_ENABLED=false`; accounts are created as `pending_payment`).

| | Base | Plataforma | Despegue | En órbita | Galaxy |
|---|---|---|---|---|---|
| Price / month | Q120 | Q349 | Q750 | Q1,200 | Q2,990 |
| Branches / users | 1 / 1 | 1 / 2 | 3 / 6 | 6 / 15 | unlimited |
| FEL, venta en vivo, Facebook & Instagram | — | ✔ | ✔ | ✔ | ✔ |
| WhatsApp | — | — | notices & reports | control, 400 commands | control, 1,500 + own number |
| Website | sold apart | sold apart | sold apart | site + store included | pro site included |
| Creator tasks / month | 0 | 0 | 1 | 2 | 4 |
| Suggestions / month | 3 | 5 | 10 | 30 | unlimited |
| Analysis modules | 1 | 2 | 3 | 6 | all |
| Support | self-service | chat | chat | chat + 1 h live | chat + 2 h live |

Only the next plan's features can be bought as add-ons, priced
`ceil5(gap × weight / Σweights × 1.3)` so that moving up is always cheaper.
Websites are a separate product: build Q1,500 / Q2,500 / Q4,000 (basic / store
/ pro) + Q150/month upkeep.

> The founder analysis (`/root/founder/pricing.md`, `offer.md` on the VPS)
> recommends **Q120 / Q279 / Q590 / Q1,090 / Q2,290**, more users per plan,
> FEL and POS from Plataforma, and a "Plan Fundador" (first month free, price
> frozen 12 months, migration done by AndRho). **Not applied to the catalog
> yet**; pending CFO cost validation.

---

## 2. Repositories

All under `github.com/IngeniosoHacker`, checked out side by side in
`~/AndRho/` (local) and `/root/` (VPS, where most recent work happens).

| Repo | Stack | Role | Runs on |
|---|---|---|---|
| **`andrho`** (this) | React 19 + Vite 7 + Tailwind 4, nginx | **Production site** `andrho.com`: landing, waitlist survey, articles, login/signup, and a reverse proxy to the dashboard at `/dashboard/` and `/api/` | Railway (AndRho project) |
| **`andrho-tracker-dashboard`** | Node/Express + vanilla JS panel; `web/` React landing; `sites/` React + Node | **Development front end** and the **customer panel**: `web/` is the landing under development (ported here when approved), `public/dashboard/` the panel, `src/` its API over the tracker DB, `sites/` the client-site template and `sites-router` | Railway (AndRho project + `Clients` project) |
| **`andrho-api`** | Go 1.27, Gin, pgx, go-redis, R scripts | **Main backend**: accounts and JWT, signup + analyzer, provisioning (ERP, sites, WhatsApp), ERP reads over JSON-RPC, insights and suggestions, plans and billing, Creators, live sales, Meta, notices, admin | Railway (AndRho project) |
| **`WebTracker`** | Node/Express, Redis + PostgreSQL | **Analytics ingestion** (`tracker.js` beacon), SEO rank worker, DataForSEO cache | Railway (AndRho project) |
| **`andrho_odoo`** | Odoo 19 Community Docker image | Image `andrho-odoo:19.0` with `andrho_core` (SSO, branding, mail neutralised) and `andrho_live_sale` | Built on the VPS |
| `VPS/` (not a repo) | Bash, docker compose, Traefik | Provisioning scripts, proxy config, R runner, WhatsApp registration | Copied to `/opt/andrho/VPS` |
| `andrho_mail` (not a repo) | Express + TS, React | Internal webmail with Markdown → HTML mail and real HTML signatures, on top of mailcow | VPS (`mailbox.andrho.com`) |
| `OLAP-Data-lakehouse` | Go ETL, MinIO, PostgreSQL, R | Experimental data lakehouse (star schemas, BI access). Not wired to the product | VPS `/root` (prototype) |

```mermaid
flowchart TB
    subgraph FE["Front ends"]
        AND["andrho<br/>prod site"]
        DASHW["andrho-tracker-dashboard/web<br/>landing in development"]
        DASHP["andrho-tracker-dashboard/public/dashboard<br/>customer panel"]
        SITES["andrho-tracker-dashboard/sites<br/>client-site template + router"]
    end
    subgraph BE["Back ends"]
        API["andrho-api<br/>Go"]
        DSRV["andrho-tracker-dashboard/src<br/>panel API (analytics, SEO)"]
        WT["WebTracker<br/>ingestion"]
    end
    subgraph ERP["ERP"]
        ODOO["andrho_odoo<br/>andrho_core + andrho_live_sale"]
        VPSD["VPS/ scripts<br/>provision · proxy · stats · whatsapp"]
    end

    DASHW -. "approved changes are ported (deploy commits)" .-> AND
    AND -- "/dashboard/ and /api/ proxied" --> DASHP
    DASHP --> DSRV
    DASHP --> API
    AND --> API
    AND -- "tracker.js" --> WT
    DSRV -- "reads tracker DB" --> WT
    API -- "registers site_id, reads events" --> WT
    API -- "SSH: provision, R" --> VPSD
    VPSD -- "docker run" --> ODOO
    API -- "JSON-RPC + SSO" --> ODOO
    API -- "Railway GraphQL: creates site services" --> SITES
    SITES -- "site lookup, articles" --> API
```

The same landing components exist in `andrho/src` and
`andrho-tracker-dashboard/web/src`: landing changes go to **both**, dev first.

---

## 3. Infrastructure

Two places run AndRho:

- **Railway** — every web service and its managed PostgreSQL/Redis. Deployed by
  `git push` to `main`. Two projects: **AndRho** (core services) and
  **Clients** (one service per customer website, plus the router).
- **VPS** `169.58.44.162` (Contabo, Debian 13, 4 vCPU / 7.8 GB RAM / 99 GB) —
  the customers' ERPs, the R statistics and AndRho's email (mailcow). The API
  controls it **only over SSH**; nothing on the VPS calls Railway.

### 3.1 Overview

```mermaid
flowchart TB
    U(["Visitors and customers<br/>(browser)"])
    STAFF(["AndRho staff / Creators"])

    subgraph RW["Railway · project AndRho"]
        direction TB
        SITE["andrho<br/>nginx · andrho.com"]
        DASH["andrho-tracker-dashboard<br/>panel + landing (dev)"]
        API["andrho-api<br/>Go · api"]
        WT["WebTracker<br/>ingestion + workers"]
        PG[("PostgreSQL plugin<br/>accounts · tracker tables")]
        RD[("Redis plugin<br/>queues · rate limits · caches")]
    end

    subgraph RC["Railway · project Clients"]
        direction TB
        ROUTER["sites-router<br/>*.web.andrho.com"]
        S1["site-‹account_id›"]
        S2["site-‹account_id›"]
    end

    subgraph VPS["VPS 169.58.44.162 · Docker"]
        direction TB
        TR["Traefik v3.6<br/>:80 / :443"]
        ODOO["odoo-‹site_id›<br/>one per customer"]
        APG[("andrho-pg<br/>postgres:16 shared")]
        R["R scripts<br/>/opt/andrho/VPS/stats"]
        MC["mailcow<br/>mail.andrho.com"]
        AM["andrho-mail<br/>mailbox.andrho.com"]
    end

    subgraph EXT["External services"]
        CL["Anthropic Claude"]
        META["Meta Graph API<br/>Facebook · Messenger · WhatsApp"]
        DFS["DataForSEO"]
        GH["GitHub API"]
        PB["Porkbun DNS API"]
        LE["Let's Encrypt"]
        RWAPI["Railway GraphQL API"]
        TT["TikTok LIVE<br/>planned"]
    end

    subgraph LWH["Live watcher · planned"]
        LW["Live watcher<br/>Firefox per live"]
    end

    U -- "andrho.com" --> SITE
    SITE -- "/dashboard/ · /api/" --> DASH
    U -- "signup, login, panel calls" --> API
    U -- "tracker.js beacons" --> WT
    U -- "name.web.andrho.com" --> ROUTER
    U -- "Tu ERP (SSO link)" --> TR
    STAFF -- "webmail" --> TR

    DASH --> PG
    API --> PG
    API --> RD
    WT --> PG
    WT --> RD
    ROUTER -- "private network<br/>*.railway.internal:8080" --> S1
    ROUTER --> S2
    ROUTER -- "GET /public/site?host=" --> API
    S1 -- "articles, logo, SEO data" --> API

    API == "SSH :22 as andrho<br/>pinned host key" ==> R
    API == "SSH: provision-client.sh" ==> ODOO
    API -- "HTTPS JSON-RPC" --> TR
    TR --> ODOO
    TR --> MC
    TR --> AM
    ODOO --> APG
    API -- "SMTP 587" --> MC

    API --> CL
    API --> META
    META -- "webhooks" --> API
    WT --> DFS
    DASH --> DFS
    API --> GH
    API --> RWAPI
    API -. "live link, planned" .-> LW
    LW -. "watches the live, planned" .-> TT
    LW -. "new comments, planned" .-> API

    classDef planned stroke-dasharray: 5 5
    class LW,TT planned
    TR -- "DNS-01 wildcard" --> PB
    TR --> LE
```

### 3.2 Railway services

| Project | Service | Repo / root | Talks to |
|---|---|---|---|
| AndRho | `andrho` | `andrho` (Dockerfile → nginx) | Proxies `/dashboard/`, `/api/` to the dashboard (`DASHBOARD_URL`, runtime). Browser calls `andrho-api` (`VITE_ANDRHO_API_URL`, build time) |
| AndRho | `andrho-tracker-dashboard` | `andrho-tracker-dashboard` | PostgreSQL (tracker tables), andrho-api, DataForSEO |
| AndRho | `andrho-api` | `andrho-api` (`railway.json`) | PostgreSQL (`DATABASE_URL`, `TRACKER_DATABASE_URL`), Redis, VPS (SSH), Claude, Meta, Railway API, GitHub, mailcow SMTP, Web Push |
| AndRho | `WebTracker` | `WebTracker` | PostgreSQL, Redis, DataForSEO |
| AndRho | PostgreSQL, Redis | plugins | Shared by the four services (each owns its tables / key prefixes) |
| Clients | `sites-router` | `andrho-tracker-dashboard`, root `sites`, `SITE_MODE=router` | andrho-api, `site-*` over the private network |
| Clients | `site-<account_id>` | created by andrho-api (`SITE_MODE=site`), no public domain | andrho-api, WebTracker script |

The development panel runs at the Railway-generated URL
`andrho-tracker-dashboard-production.up.railway.app` (`dev.andrho.com` does
**not** exist). The API's public URL is
`andrho-api-production.up.railway.app`.

### 3.3 Shared PostgreSQL and Redis

```mermaid
flowchart LR
    subgraph PG["Railway PostgreSQL"]
        A1["andrho-api tables<br/>accounts · users · refresh_tokens · staff<br/>account_setup · provisioning_jobs · odoo_connections<br/>suggestions · insights_runs · creator_tasks<br/>account_plan · account_sites · site_seo · articles<br/>live_* · meta_pages · account_features<br/>waitlist_submissions · token_usage · push_subscriptions …"]
        T1["WebTracker tables<br/>sites · sessions · pageviews · events<br/>scroll_segments · bot_visits · ai_visibility_goals<br/>seo_keywords · seo_rank_checks · seo_api_cache …"]
    end
    subgraph RD["Railway Redis"]
        R1["queue:events · sessions:active · session:meta:*<br/>(WebTracker)"]
        R2["ratelimit:* · progress cache · insights cache<br/>(andrho-api)"]
    end
    API["andrho-api"] --> A1
    API -- "upsert sites, read events" --> T1
    WT["WebTracker"] --> T1
    WT --> R1
    API --> R2
    DASH["dashboard src/"] -- "read-only analytics" --> T1
```

WebTracker owns and migrates its schema; andrho-api only upserts `sites` and
reads. **Push WebTracker first** when its schema changes.

---

## 4. Domains and DNS

DNS for `andrho.com` is at **Porkbun** (not Cloudflare).

```mermaid
flowchart LR
    subgraph DNS["andrho.com · Porkbun"]
        D1["andrho.com · www"]
        D2["*.web.andrho.com"]
        D3["mail · mailbox · autodiscover · autoconfig"]
        D4["vps.andrho.com"]
        D5["*.erp.andrho.com"]
    end
    D1 --> RW1["Railway edge<br/>service andrho"]
    D2 --> RW2["Railway edge<br/>sites-router (Clients)"]
    D3 --> V["VPS 169.58.44.162"]
    D4 --> V
    D5 --> V
```

| Name | Points to | Used for | TLS |
|---|---|---|---|
| `andrho.com`, `www` | Railway | Production site (+ panel at `/dashboard/`) | Railway |
| `*.web.andrho.com` | Railway (`sites-router`) | Customer websites | Railway wildcard (CNAME + `_acme-challenge` + TXT, created by `go run ./cmd/sites-wildcard`) |
| `*.erp.andrho.com` | VPS | One ERP per customer: `<site_id>.erp.andrho.com` | One wildcard cert, Let's Encrypt **DNS-01 via Porkbun** (Traefik) |
| `vps.andrho.com` | VPS | `VPS_HOST` for the API's SSH | — |
| `mail`, `mailbox`, `autodiscover`, `autoconfig` | VPS | mailcow + andrho-mail | mailcow's own cert, served by Traefik |

Why wildcards: Let's Encrypt allows ~50 new certs/week per registered domain;
one wildcard per zone means signups never hit that limit. Next to mailcow the
DNS challenge is **mandatory** (an HTTP challenge in Traefik would swallow
mailcow's `/.well-known/acme-challenge/`).

---

## 5. The VPS in detail

### 5.1 Ports, proxy and networks

mailcow only publishes 80/443 on `127.0.0.1`; Traefik owns 80/443 on the public
IP and joins mailcow's network with fixed IP `172.22.1.240`.

```mermaid
flowchart TB
    NET(["Internet"])
    NET -- ":22" --> SSH["sshd<br/>root: staff key<br/>andrho: API key with restrict"]
    NET -- ":80 / :443 on 169.58.44.162" --> TR["Traefik v3.6 · proxy-traefik-1"]
    NET -- ":25 :465 :587 :993 …" --> MCMAIL["mailcow postfix / dovecot"]

    subgraph NA["docker network andrho"]
        O1["odoo-andrho"]
        O2["odoo-servitec"]
        O3["odoo-prueba-vps (test)"]
        PG[("andrho-pg<br/>DB + role per client")]
    end
    subgraph NM["docker network mailcow (172.22.1.0/24)"]
        NGX["nginx-mailcow<br/>bound to 127.0.0.1:80/443"]
        AM["andrho-mail :3000"]
        MCO["SOGo · php-fpm · rspamd · clamd …"]
    end

    TR -- "Host ‹site_id›.erp.andrho.com<br/>cert *.erp.andrho.com" --> O1
    TR --> O2
    TR --> O3
    O1 --> PG
    O2 --> PG
    O3 --> PG
    TR -- "mail.*, mailbox.*, autodiscover.*, autoconfig.*<br/>TLS with mailcow's cert + X-Forwarded-For" --> NGX
    TR -- ":80 only /.well-known/acme-challenge/" --> NGX
    NGX --> AM
    NGX --> MCO
    SSH -. "docker / bash scripts" .-> O1
    SSH -.-> PG
```

- Postgres and Odoo never publish ports; they live on the `andrho` network.
- Traefik terminates TLS for mail with mailcow's certificate (mounted
  read-only) so mailcow's netfilter still sees real client IPs. A systemd path
  unit (`andrho-mailcow-cert.path`) reloads it when mailcow renews.
- Capacity (`/root/erp_capacity_report.md`): **RAM is the limit**. Shared with
  mailcow this box fits ~7 small ERP clients (~4 mixed). A dedicated 8 vCPU /
  32 GB server fits ~37 mixed (58 small). Odoo runs threaded (≈1 core per
  client).

### 5.2 Files on the VPS

| Path | What |
|---|---|
| `/opt/andrho/VPS/` | Copy of local `VPS/` (rsync, not a repo): `odoo/`, `proxy/`, `stats/`, `whatsapp/` |
| `/opt/andrho/andrho_odoo/` | Clone used to build `andrho-odoo:19.0` |
| `/opt/andrho/vps.env` | Server settings (`ERP_DOMAIN`, `PROXY_BIND`, `ERP_WILDCARD=1`, `ACME_DNS_PROVIDER=porkbun`), `root:andrho 640` |
| `/opt/andrho/proxy-secrets.env` | Porkbun API keys, `root 600`, Traefik only |
| `/opt/andrho/clients/<site_id>/` | `odoo.conf` + `odoo.json` per client (**contain passwords**) |
| `/opt/mailcow-dockerized/` | mailcow |
| `/root/andrho_mail/` | Internal webmail |
| `/root/{andrho-api,andrho-tracker-dashboard,WebTracker,andrho_odoo}` | Working clones (push to `main` from here deploys) |
| `/root/*.md`, `/root/founder/` | Status, pending work, pricing/offer/market analysis |

Start Traefik **always** with all three compose files and both env files
(otherwise it falls back to the HTTP challenge and breaks mailcow renewals):

```sh
cd /opt/andrho/VPS/proxy
docker compose -p proxy --env-file /opt/andrho/vps.env --env-file /opt/andrho/proxy-secrets.env \
  -f docker-compose.yml -f docker-compose.wildcard.yml -f docker-compose.mailcow.yml up -d
```

---

## 6. Key flows

### 6.1 Signup and ERP provisioning

```mermaid
sequenceDiagram
    autonumber
    actor Owner
    participant Web as signup.html
    participant API as andrho-api
    participant AI as Claude
    participant DB as PostgreSQL
    participant VPS as VPS (SSH, user andrho)
    participant Odoo as odoo-‹site_id›

    Owner->>Web: Quick (one paragraph) or custom (full survey)
    Web->>API: POST /analyzer/describe
    API->>AI: read the paragraph (context andrho.md)
    AI-->>API: survey answers, brand, contact
    Web->>API: POST /analyzer/suggest
    API-->>Web: packages, modules, recommended plan (rules + Claude blended)
    Owner->>Web: picks plan, modules, add-ons, boarding pass
    Web->>API: POST /auth/register
    API->>DB: account, owner, site_id, setup, account_plan (pending_payment)
    API->>DB: provisioning_jobs: erp, website, whatsapp, meta
    API-->>Web: tokens (signup ends before the ERP)
    API->>VPS: bash provision-client.sh ‹site_id› company (DB_MODE, ODOO_MODULES, OWNER_*)
    VPS->>Odoo: create DB + role in andrho-pg, install apps, admin, SSO secret, run container with Traefik labels
    loop while running
        VPS-->>API: PROGRESS n text
        API->>DB: job progress (panel ring "Creando tu ERP · N%")
    end
    VPS-->>API: final JSON (url, login, password, sso_secret)
    API->>DB: odoo_connections (sealed with SECRETS_KEY)
    API-->>Owner: email + push "Tu ERP está listo"
```

If the VPS isn't configured the job waits in `esperando_vps`; failed jobs
retry every 10 minutes (5 attempts). **Never re-run `provision-client.sh` for
an existing client**: it resets the admin password and SSO secret.

### 6.2 "Tu ERP" single sign-on

```mermaid
sequenceDiagram
    actor User
    participant Panel as Panel /dashboard/
    participant API as andrho-api
    participant Odoo as ‹site_id›.erp.andrho.com

    User->>Panel: click "Tu ERP"
    Panel->>API: POST /erp/sso (JWT)
    API-->>Panel: /andrho/sso?t=token (HMAC-SHA256, 60 s, jti, aud = DB)
    Panel->>Odoo: open new tab
    Odoo->>Odoo: andrho_core verifies signature, aud, exp, unused jti
    Odoo-->>User: session opened (user created if needed) → Inventory
    Note over Odoo: /web/login and logout redirect to DASHBOARD_URL<br/>support access: /web/login?local=1
```

### 6.3 Insights and suggestions

```mermaid
flowchart LR
    OPEN["Owner opens a panel section"] --> INS["POST /insights/:section<br/>cached 10 min"]
    INS --> EX["Extract<br/>tracker sessions · pageviews · AI crawls<br/>Odoo products · POS orders · CRM leads"]
    EX --> ST["Statistics in Go<br/>week-over-week · z-score anomalies<br/>trend · stock cover · lost customers"]
    EX --> RS["R over SSH on the VPS<br/>web_anova.R · seo_ranks.R · afford.R"]
    ST --> F["Findings<br/>resumen · comentario · notificación"]
    RS --> F
    F --> CL["Claude: plain Spanish<br/>(rule-based text without API key)"]
    CL --> SG["Suggestion (sugerida)<br/>within plan quota"]
    SG --> WHY["'¿Por qué?' view<br/>chart + confidence: Comprobado · Patrón claro · Para vigilar"]
    SG --> ACC{"Accepted?"}
    ACC -- "ERP action" --> AUTO["AndRho executes<br/>e.g. odoo.InstallModules CRM / Ventas"]
    ACC -- "human work" --> MATCH["Creator matching<br/>skill 3.0 · availability 1.5 · load −1.5<br/>punctuality 1.0 · knows client 1.0"]
    MATCH --> TASK["creator_tasks → delivered → suggestion closed"]
```

Statistical evidence (p-values, ANOVA) is stored apart
(`suggestions.evidence`) and shown only to Creators.

### 6.4 Customer websites

```mermaid
sequenceDiagram
    participant API as andrho-api (SiteLoop, every minute)
    participant RW as Railway GraphQL (Clients)
    participant R as sites-router
    participant S as site-‹account_id›
    actor V as Visitor

    API->>API: reserve subdomain (account_sites)
    API->>RW: serviceCreate, variables, root dir "sites", connect repo
    API->>RW: delete any *.up.railway.app domain
    RW-->>API: deployment done → status live
    V->>R: https://name.web.andrho.com/...
    R->>API: GET /public/site?host= (cache 60 s)
    R->>S: http://site-‹id›.railway.internal:8080 (+ X-Forwarded-Host)
    S-->>V: page with own robots, sitemap, canonical, LocalBusiness
    Note over S: "en construcción" + noindex until the Creator delivers
```

Built only with the `website` capability (En órbita, Galaxy) or a purchased
site; otherwise `status=offered` and it activates on plan upgrade.

### 6.5 Venta en vivo (Facebook lives)

```mermaid
sequenceDiagram
    actor Seller
    actor Buyer
    participant API as andrho-api
    participant Meta as Meta Graph API
    participant Odoo as Odoo (andrho_live_sale)

    Seller->>API: Activate (installs ERP module) + Connect Facebook Page
    Seller->>API: Organizar venta (items, short names)
    API->>Odoo: create live session and items
    Meta-->>API: live_videos webhook / poll comments every 2 s
    Buyer->>Meta: comments "blusa roja 2"
    API->>Meta: private reply with Sí / No (Messenger)
    Buyer->>Meta: Sí
    API->>Odoo: confirm: stock reservation + shipping card
    API->>Meta: ask phone and address
    Note over API: no answer in LIVE_CONFIRM_MINUTES → next commenter
    Seller->>API: end live → publish unsold items ("comenta Mío")
```

Works today only with accounts that have a role in AndRho's Meta app
(development mode). Real buyers need business verification + App Review.

### 6.6 Analytics ingestion

```mermaid
flowchart LR
    P["Any site with tracker.js<br/>(andrho.com, client sites)"] -- "batched beacons" --> C["WebTracker /collect"]
    C --> Q["Redis queue:events"]
    Q --> FW["flushWorker"] --> PG[("sessions · pageviews · events<br/>scroll_segments · bot_visits")]
    SW["sessionSweeper"] --> PG
    RK["rankWorker (daily)"] -- "DataForSEO" --> PG
    PG --> D["dashboard src/ API<br/>/api/sites/:siteId/*"]
    PG --> I["andrho-api insights"]
```

The landing's asteroid mini-game reports through the same pipeline as custom
events (`game_session`, `game_theme_segment`, `game_registration`) under
`site_id = 'andrho'`; `analysis/anova.py` reads them back.

### 6.7 TikTok live sales (design)

**Status: designed, not built.** TikTok has no official API to read the
comments of a live (third-party libraries and vendors agree, see
*Alternatives and risks*), so AndRho reads them the way a viewer does: from a
real browser window. Everything after the comment reuses what exists for
Facebook (short-name matching, ERP reservation, CRM contacts) and the
store's own WhatsApp number (`andrho-api` `/whatsapp/business`), never
AndRho's.

1. The seller pastes the link of their live in the panel.
2. AndRho sends the link (and the live's short names) to a Linux **live
   watcher** host. It can be a local machine; it doesn't have to be the VPS.
   The channel, SSH like the ERP scripts or a queue, is still open.
3. The watcher opens `firefox <link>`, logged in with an AndRho TikTok
   account.
4. Every second it takes a screenshot of the comment area. An OCR script
   compares it with the previous one and, when there are new comments,
   decides whether any is a purchase: a match with the products' short
   names, the same rule as Facebook lives. Every comment goes to the live's
   log.
5. A purchase looks up the buyer in the CRM by their TikTok username:
   - known and with WhatsApp → the WhatsApp pipeline writes to them from the
     store's number;
   - unknown → an alert in the panel, so the seller says on air that
     `@user` should write on WhatsApp with their TikTok username.
6. When that WhatsApp message arrives, AndRho links the number and the
   TikTok username in the CRM, finds the comment in the live's log and
   answers right away with the item's confirmation.
7. If the same TikTok username arrives from two different numbers, AndRho
   asks for a screenshot of the profile or generates a code the person must
   send by TikTok DM.

```mermaid
flowchart LR
    S(["Seller"]) -- "pastes the live link" --> API["andrho-api"]
    API -- "link + short names<br/>SSH or queue, TBD" --> LW["Live watcher<br/>Firefox with an<br/>AndRho TikTok account"]
    LW -- "screenshot of the<br/>comment area every 1 s" --> OCR["OCR + diff<br/>new comments only"]
    OCR --> LOG[("Live log<br/>every comment")]
    OCR --> DET{"Purchase?<br/>matches a short name"}
    DET -- "yes" --> CRM{"TikTok user<br/>in the CRM?"}
    DET -- "no" --> LOG
    CRM -- "yes, has WhatsApp" --> WA["WhatsApp pipeline<br/>store's own number"]
    CRM -- "no" --> PANEL["Panel alert<br/>seller asks on air"]
    PANEL -.-> WA
```

New buyer, from the comment to the confirmation:

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant TT as TikTok LIVE
    participant LW as Live watcher
    participant API as andrho-api
    actor Seller as Seller in the panel
    participant WA as Store's WhatsApp
    participant ERP as Odoo CRM

    Buyer->>TT: comments "blusa roja"
    LW->>TT: screenshot and OCR every second
    LW->>API: new comment from @user with its time
    API->>ERP: reserve the item and look up @user
    ERP-->>API: unknown TikTok user
    API-->>Seller: alert, @user bought blusa roja and has no WhatsApp
    Seller->>TT: on air, @user please write us on WhatsApp with your TikTok user
    Buyer->>WA: message with @user
    WA->>API: webhook on the store's number
    API->>ERP: link the phone and @user on the contact
    API->>API: find the comments of @user in the live log
    API->>WA: confirmation with Sí and No
    Buyer->>WA: Sí
    API->>ERP: confirm the reservation and the shipping card
```

Identity: one TikTok username, two phone numbers.

```mermaid
flowchart TD
    IN["WhatsApp message<br/>with a TikTok username"] --> Q{"Username already linked<br/>to another number?"}
    Q -- "no" --> LINK["Link number and username<br/>in the CRM"]
    Q -- "yes" --> ASK{"Ask for proof"}
    ASK -- "option A" --> SHOT["Screenshot of the<br/>TikTok profile, logged in"]
    ASK -- "option B" --> CODE["One-time code<br/>sent by TikTok DM"]
    ASK -. "option C, read-only" .-> LIVECODE["One-time code<br/>commented in the live"]
    SHOT --> REV["Seller or AndRho reviews it"]
    CODE --> DMR["Watcher reads<br/>AndRho's DM inbox"]
    LIVECODE -.-> LWR["Watcher reads it<br/>like any comment"]
    REV --> OK{"Proven?"}
    DMR --> OK
    LWR -.-> OK
    OK -- "yes" --> LINK
    OK -- "no" --> HOLD["Keep the first link<br/>the order waits"]
```

Several lives at once, with a priority by plan when the watcher is full:

```mermaid
flowchart LR
    subgraph QUEUE["Live queue in andrho-api"]
        direction TB
        L1["Galaxy live"]
        L2["En órbita live"]
        L3["Plataforma live"]
    end
    QUEUE --> SCHED{"Scheduler<br/>priority by plan,<br/>then start time"}
    subgraph HOST["Live watcher host"]
        direction TB
        D1["Session 1<br/>Xorg desktop 1 or Xvfb :101<br/>Firefox + its live id"]
        D2["Session 2<br/>desktop 2 or Xvfb :102"]
        DN["Session N<br/>limit: desktops, or RAM and CPU"]
        ROT["Xorg variant only<br/>rotation loop: switch desktop,<br/>screenshot, next"]
    end
    SCHED -- "free slot" --> D1
    SCHED -- "free slot" --> D2
    SCHED -- "free slot" --> DN
    SCHED -- "no slot" --> WAIT["Waits<br/>the panel says so"]
    ROT -.-> D1
    ROT -.-> D2
    ROT -.-> DN
    D1 -- "comments tagged<br/>with the live id" --> API["andrho-api"]
    D2 --> API
    DN --> API
```

**Open problems**

- **Several lives at the same time.** The original idea is one Firefox
  window per Xorg desktop, rotating through the desktops in a loop and
  knowing which live each one shows, to write to the right log. Limits: the
  desktops a display setup holds (around 20 with 2 monitors), a full rotation
  gets slower with every live (a comment can scroll away before its desktop
  comes back), and when more lives overlap than there are slots, higher plans
  go first.
- **Being flagged as a bot.** The original reasoning is that a real window
  watching a live is a real view, so it shouldn't be reported. See the risks
  below: one account watching many lives without pause can still look
  automated.

#### Alternatives and risks

None of these replaces the design above; they are options to weigh before
building it.

| Option | How it works | Pros | Cons |
|---|---|---|---|
| **Xorg desktops** (original) | One Firefox window per desktop, rotated in a loop, screenshot + OCR | Real, visible windows; easy to watch by hand | Capped by desktops (~20 on 2 monitors); rotation delay grows with every live; one session's crash can stop the loop |
| **Xvfb**, one virtual display per live (`:101`, `:102`…) | Each live gets its own headful Firefox on its own [Xvfb](https://xorg.freedesktop.org/archive/X11R7.7/doc/man/man1/Xvfb.1.xhtml) display; screenshots per display, no rotation | No monitor limit, no rotation, sessions independent; still a real headful browser | The limit becomes RAM and CPU |
| **Read the DOM** with Playwright or Selenium on Firefox | The comments' text is read from the page instead of from pixels; OCR stays as fallback | No OCR errors (accents, emoji, usernames), no screenshot diff, exact usernames | TikTok's markup changes without notice and its class names are generated; [Playwright needs its own patched Firefox](https://playwright.dev/docs/browsers), not the branded one; it is more clearly "automation" |
| **Unofficial Webcast libraries**: [TikTokLive](https://github.com/isaackogan/TikTokLive) (Python), [TikTok-Live-Connector](https://github.com/zerodytrash/TikTok-Live-Connector) (Node) | Connect to TikTok's internal Webcast push service with only the live's `@username`, no browser and, to read, no login | Exact comments with user ids, very light (no browser), many lives per host | Reverse engineered: TikTokLive says it is "not a production-ready API"; breaks when TikTok changes the protocol; request signing goes through Euler Stream's server by default, with free community rate limits |
| **Managed service**: [Euler Stream](https://www.eulerstream.com/pricing) | Their WebSocket forwards a live's events; they deal with signing and protocol changes | Least work, most stable of the unofficial routes | Paid as we grow: free tier 1.5K requests/day, 100 rooms/day, 25 concurrent WebSockets; US$50/month 1K rooms/day, 100 WebSockets; US$100/month unlimited rooms, 250 WebSockets (prices as of Nov 2026). A third party in the middle of buyer data; still not TikTok's API |

**Capacity estimate (browser designs).** No source measures Firefox under
Xvfb. The closest measurement, Mozilla's
[Bugzilla 1904990](https://bugzilla.mozilla.org/show_bug.cgi?id=1904990)
(Firefox 127 on Android playing a YouTube video), shows ~435 MB for the main
process, ~453 MB for the GPU process and ~1.65 GB RSS across all of
Firefox's processes. A desktop Firefox with one live tab, its own profile and
software video decoding (Xvfb has no GPU) should land in the same range, so
plan around **1 to 1.5 GB of RAM and up to one core per live** until a real
test with `ps` on the watcher says otherwise. Muting the tab and forcing the
lowest video quality should lower it. On a box like the VPS (4 vCPU, 7.8 GB, shared
with mailcow and the ERPs) that is only a handful of lives, another reason to
keep the watcher off the VPS.

**TikTok's terms and the risk of a block.** TikTok's
[Terms of Service](https://www.tiktok.com/legal/page/row/terms-of-service/en)
(last updated 1 December 2025) forbid to "use automated scripts to collect
information from or otherwise interact with the Services", and its
[Community Guidelines](https://www.tiktok.com/community-guidelines/en/integrity-authenticity)
(effective 24 September 2026) say "We strictly prohibit automation tools,
scripts, or other tricks designed to bypass our systems", with "content
removal, account bans, or other enforcement". A real window is a real view,
but a script that screenshots it and reads the comments is still an
automated script, and one AndRho account watching many lives at once,
without pause, looks automated whatever the method. Automatic DMs with codes
(option B above) raise the risk further: they are messages written by a
script. The Webcast libraries and Euler Stream are not TikTok's API either.
Mitigations:

- one TikTok account per watcher session (or per few), never one account for
  every live;
- caps per account: concurrent lives, hours a day, pauses between lives;
- read only: no likes, follows, comments or DMs sent by the watcher. Prefer
  option C (the buyer comments the code in the live) over DMs;
- the watcher only opens lives a seller registered in AndRho, never browses;
- if an account is blocked, the live falls back to the seller's manual list
  in the panel, and nothing else stops.

**Decision pending:** which reading method (desktops, Xvfb, DOM or Webcast),
whether to accept a third party (Euler Stream), and how many TikTok accounts
AndRho runs.

**Privacy.** A TikTok username is public, but linking it to a phone number,
purchases and an address creates new personal data. It needs the same notice
and consent as the Facebook flow: the first WhatsApp message says the data is
kept only to manage the order, the consent's date and channel go on the
contact, and the seller's privacy link closes the conversation. Live logs keep
comments only as long as an order needs them; profile screenshots (option A)
are checked and deleted, never stored.

---

## 7. Data and trust boundaries

```mermaid
flowchart TB
    subgraph Browser
        LS["localStorage<br/>andrho_access_token · refresh token"]
    end
    API["andrho-api<br/>issues JWT HS256 (30 min) + opaque refresh (30 d, rotated, stored hashed)"]
    DASH["dashboard src/<br/>verifies same JWT_SECRET<br/>URL site_id must equal token site_id"]
    ODOO["Odoo<br/>trusts only HMAC SSO tokens (per-client sso_secret)"]
    VPS["VPS<br/>trusts only the API's SSH key (restrict)<br/>API pins the VPS host key"]
    META["Meta webhooks<br/>X-Hub-Signature-256 with META_APP_SECRET"]

    LS -- "Bearer JWT" --> API
    LS -- "Bearer JWT" --> DASH
    API -- "secrets sealed with SECRETS_KEY<br/>(Odoo passwords, SSO secrets, Page tokens)" --> ODOO
    API --> VPS
    META --> API
```

| Secret | Lives in | Never |
|---|---|---|
| `JWT_SECRET` | Railway: andrho-api **and** dashboard (must match) | — |
| `SECRETS_KEY` | Railway andrho-api + password manager | Change it: stored ERP credentials become unreadable |
| `VPS_SSH_KEY`, `VPS_HOST_KEY` | Railway andrho-api | Anywhere else (the `andrho` user is in group `docker` ≈ root) |
| Porkbun keys | `/opt/andrho/proxy-secrets.env` (and Railway for site wildcards) | A repo or chat |
| Meta, DataForSEO, Anthropic, Railway, SMTP, VAPID | Railway variables | A repo or chat |
| Client ERP credentials | `/opt/andrho/clients/<id>/odoo.json` + sealed in DB | Shared |

Roles: account roles `owner`, `admin`, `editor`, `viewer`; AndRho staff
`admin` and `creator` (from `ANDRHO_ADMINS` / `ANDRHO_CREATORS`).

---

## 8. Deploying

```mermaid
flowchart LR
    DEV["Local ~/AndRho or VPS /root clones"] -- "git push main" --> GH["GitHub<br/>IngeniosoHacker/*"]
    GH -- "auto deploy" --> RW["Railway services"]
    DEV -- "rsync VPS/ → /opt/andrho/VPS" --> V["VPS scripts"]
    GH -- "git pull + docker build andrho-odoo:19.0" --> IMG["Odoo image"]
    IMG -- "new clients immediately;<br/>existing: restart / -u andrho_core" --> OC["odoo-* containers"]
```

Rules of the house:

1. **Dev first.** Landing/panel changes go to `andrho-tracker-dashboard`
   (`web/`) first; they reach this repo only after explicit approval
   ("deploy: frontend from andrho-tracker-dashboard@<sha>" commits). Pending
   prod work waits on a local branch (today `rebrand-2.0.1`).
2. `andrho-api` has a single `main`, shared by dev and prod.
3. WebTracker before the others when its schema changes.
4. Nothing is deployed as a service on the VPS except the ERP stack, R and mail.
5. Building `andrho-api` locally needs `GOTOOLCHAIN=auto` (go.mod wants 1.27).
6. When a feature ships, update `andrho-api/internal/ai/context/andrho.md`
   (the context every Claude prompt starts with).

---

## 9. This repository

### Pages

| Page | Source | What |
|---|---|---|
| `/` | `index.html`, `src/App.jsx`, `src/components/sections/*` | Landing: Relájate, Cómo funciona, IA con criterio, Adapta, Todo en una cuenta, La nave, Creators, Juego, Progreso, Artículos, FAQ. Returning visitors get `ShortLanding.jsx` |
| `/waitlist.html` | `src/waitlist.jsx` | Adaptive survey; plan recommendation from `POST /waitlist/recommendation` |
| `/signup.html`, `/login.html`, `/accept-invite.html` | `src/*.jsx`, `src/lib/authApi.js` | Talk to andrho-api directly (`VITE_ANDRHO_API_URL`) |
| `/articulos/` | `articulos/*.html`, `src/lib/articles.js` | Static articles (pre-rendered for SEO); `plantilla.html` loads articles uploaded from the panel via `GET /public/sites/andrho/articles/:slug` |
| `/dashboard/`, `/api/` | `docker-entrypoint.sh`, `nginx.conf` | Reverse proxy to the dashboard when `DASHBOARD_URL` is set (same origin, so the login session is shared) |

SEO: `vite.config.js` fills `<!--seo:*-->` / `<!--article*:*-->` markers with
meta tags, JSON-LD and a static HTML copy for crawlers that don't run JS.
`public/` has `robots.txt`, `sitemap.xml` and `llms.txt`.

### Run

```sh
cp .env.example .env          # VITE_ANDRHO_API_URL=http://localhost:8080
npm install
npm run dev
npm run build                 # fails on purpose if VITE_ANDRHO_API_URL is a *.railway.internal host
```

### Production container

```mermaid
flowchart LR
    B["node:22-alpine<br/>npm ci + vite build<br/>ARG VITE_ANDRHO_API_URL"] --> N["nginx:alpine<br/>dist/ + nginx.conf"]
    N --> E["docker-entrypoint.sh<br/>writes /dashboard/ and /api/ proxy<br/>from DASHBOARD_URL"]
```

### Mini-game data

The asteroid game (`src/components/sections/Juego.jsx`, `src/lib/gameStorage.js`)
sends its events through `window.atrk()` from `tracker.js`. To analyse them,
take `DATABASE_URL` (or `DATABASE_PUBLIC_URL` from outside Railway) from the
PostgreSQL plugin and run `python analysis/anova.py`. Day to day, the panel's
admin "Minijuego" tab (`GET /admin/game`) shows the same data.

---

## 10. Status, pending work and risks

**Live in production:** site and waitlist, signup with analyzer, ERP
provisioning (clients `andrho`, `servitec`; `prueba-vps` is a test to delete),
SSO, panel, tracker, insights, Creators.

**Built but not proven against the real service:** Odoo module install from a
suggestion, R over SSH, Railway/Porkbun site provisioning and the
`*.web.andrho.com` wildcard, DataForSEO, ERP-ready email/push, data kit load
into Odoo.

**Waiting on configuration:** VAPID keys, SMTP sender mailbox, Meta app
variables (`META_*`, `API_PUBLIC_URL`, `META_LOGIN_CONFIG_ID`); legal pages
(privacy, terms, data deletion) required by Meta.

**Product decisions open:** WhatsApp control channel design and Meta Tech
Provider application (long path, blocks real clients); add-on weights; Base and
Plataforma limits; whether a site build counts as a Creator task; enforcing
user/branch limits; panel showing only the sections a client has; hiding
Odoo's *Apps* menu from clients; several companies per account (one ERP per
company); new pricing ladder; payment provider (BAC partnership being
explored, `/root/founder/bac-partnership.md`). **TikTok live sales**
([6.7](#67-tiktok-live-sales-design)): reading method (Xorg desktops, Xvfb,
DOM or the unofficial Webcast libraries / Euler Stream), how many TikTok
accounts AndRho runs, where the live watcher runs and how the API reaches it
(SSH or a queue), identity proof (profile screenshot, DM code or a code
commented in the live) and the priority by plan when lives overlap.

**Operational risks:**

- **No backups yet** of `andrho-pg`, `odoo-*` volumes or `/opt/andrho/clients`.
- The VPS is shared with mailcow; past ~7 small ERP clients it needs a
  dedicated server.
- `upgrade-clients.sh` (recreate containers with a new image) and the
  suspend/delete-client flow don't exist yet.
- The GitHub token in `/root/.git-credentials` should be rotated to a
  fine-grained one.
- `ALLOWED_ORIGINS` must be restricted to the real front-end origins.
- **TikTok live sales (planned):** TikTok's terms forbid automated scripts
  and its guidelines ban automation tools, so the AndRho accounts used by the
  watcher can be banned; the unofficial Webcast protocol can break without
  notice; OCR misreads names and usernames; each watched live costs roughly
  1 to 1.5 GB of RAM and up to a core; TikTok usernames linked to phone
  numbers are personal data that need notice and consent.

---

## 11. Where the rest of the documentation lives

| Document | Where | About |
|---|---|---|
| `VPS-ESTADO.md` | local `~/AndRho/` | Current VPS state, decisions, variables, quick checks |
| `VPS-MANUAL.md` | local `~/AndRho/` | Step-by-step VPS setup |
| `ERP.md` | local `~/AndRho/` | ERP design: modules, SSO, DB modes, operations |
| `Functionalities.md`, `waitlist.md`, `articles.md` | local `~/AndRho/` | Original MVP spec, personas, WhatsApp/Meta requirements |
| `README.md`, `RESUMEN-AVANCES.md`, `PENDIENTES-ANDRHO.md`, `todo.md` | VPS `/root/` | Latest status, pending variables, decisions |
| `erp_capacity_report.md` | VPS `/root/` | Odoo capacity model |
| `founder/` | VPS `/root/` | Pricing, offer, competitors, marketing, live-sale spec, Meta setup guide |
| `andrho-api/README.md` | repo | Every endpoint, env var and JWT contract |
| `andrho-api/internal/ai/context/andrho.md` | repo | What Claude is told about AndRho |
| `andrho-tracker-dashboard/README.md`, `sites/README.md` | repo | Panel, landing, client sites |
| `WebTracker/README.md` | repo | Tracker, AI visibility, SEO worker |
| `andrho_odoo/README.md` | repo | Odoo image and modules |
| `VPS/README.md`, `VPS/whatsapp/README.md` | local `VPS/` | Scripts and WhatsApp/Meta notes |
| `PRODUCT.md`, `PROGRESS.md` (this repo) | repo | Original product vision and the Sept 2026 status (historical) |

---

## License

GNU AGPLv3. All rights reserved.
