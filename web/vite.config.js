import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { SITE, LEGAL, jsonLd, staticLandingHtml } from './src/lib/seo.js'
import { INDUSTRIES, findIndustry, industryHead, industryHtml } from './src/lib/industries.js'
import { CAMPAIGNS, campaignUrl, findCampaign } from './src/lib/campanas.js'
import { ARTICLES, articleHead, articleHtml, articlesIndexHead, articlesIndexHtml, findArticle } from './src/lib/articles.js'

const resolvePath = (p) => fileURLToPath(new URL(p, import.meta.url))

// Fills the <!--seo:*--> markers in index.html from src/lib/seo.js: meta
// tags, JSON-LD and a static copy of the page for crawlers that don't run JS
// (see the comment at the top of seo.js).
function landingSeo() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  return {
    name: 'andrho-landing-seo',
    transformIndexHtml(html) {
      if (!html.includes('<!--seo:head-->')) return html
      const head = [
        `<title>${esc(SITE.title)}</title>`,
        `<meta name="description" content="${esc(SITE.description)}" />`,
        `<link rel="canonical" href="${SITE.url}/" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${SITE.name}" />`,
        `<meta property="og:locale" content="${SITE.locale}" />`,
        `<meta property="og:url" content="${SITE.url}/" />`,
        `<meta property="og:title" content="${esc(SITE.title)}" />`,
        `<meta property="og:description" content="${esc(SITE.description)}" />`,
        `<meta property="og:image" content="${SITE.ogImage}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${esc(SITE.title)}" />`,
        `<meta name="twitter:description" content="${esc(SITE.description)}" />`,
        `<meta name="twitter:image" content="${SITE.ogImage}" />`,
        `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`,
      ].join('\n')
      return html.replace('<!--seo:head-->', head).replace('<!--seo:body-->', staticLandingHtml())
    },
  }
}

// The legal pages (privacidad/, terminos/, eliminar-datos/): the business's
// data from LEGAL (seo.js, as the RTU says) and their footer, so the footer
// Meta checks reads the same everywhere.
function legalPages() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  return {
    name: 'andrho-legal-pages',
    transformIndexHtml(html) {
      if (!html.includes('__LEGAL_') && !html.includes('<!--legal:footer-->')) return html
      const foot = `<footer class="legal-foot">
<p>${esc(LEGAL.tradeName)} es un establecimiento de ${esc(LEGAL.owner)} · NIT ${esc(LEGAL.nit)}</p>
<p>${esc(LEGAL.address)} · Teléfono <a href="${LEGAL.phoneHref}">${esc(LEGAL.phone)}</a></p>
<p><a href="/privacidad/">Política de privacidad</a> · <a href="/terminos/">Términos de servicio</a> · <a href="/eliminar-datos/">Eliminación de datos</a></p>
</footer>`
      return html
        .replaceAll('__LEGAL_OWNER__', esc(LEGAL.owner))
        .replaceAll('__LEGAL_NIT__', esc(LEGAL.nit))
        .replaceAll('__LEGAL_ADDRESS__', esc(LEGAL.address))
        .replaceAll('__LEGAL_PHONE_HREF__', LEGAL.phoneHref)
        .replaceAll('__LEGAL_PHONE__', esc(LEGAL.phone))
        .replace('<!--legal:footer-->', foot)
    },
  }
}

// The web tracker, only where VITE_TRACKER_SITE_ID says so. Every page has a
// <!--tracker--> marker; without the variable it's left empty, so this
// development site doesn't send visits into the site_id production reports
// under ("andrho"): the dashboard's Web section must show only real visitors.
// To test the tracker here, build with a site of its own, e.g.
// VITE_TRACKER_SITE_ID=andrho-dev (VITE_TRACKER_URL overrides the script URL).
function trackerTag(env) {
  const siteId = env.VITE_TRACKER_SITE_ID || ''
  const src = env.VITE_TRACKER_URL || 'https://webtracker-production-b8d7.up.railway.app/tracker.js'
  const tag = siteId ? `<script src="${src}" data-site-id="${siteId.replace(/"/g, '')}" defer></script>` : ''
  return {
    name: 'andrho-tracker',
    transformIndexHtml: (html) => html.replace('<!--tracker-->', tag),
  }
}

// Same for the articles: /articulos/ (<!--articles:*-->) and each
// /articulos/<slug>.html (<!--article:*-->, slug from #root's data-slug).
function articlesSeo() {
  return {
    name: 'andrho-articles-seo',
    transformIndexHtml(html) {
      if (html.includes('<!--articles:head-->')) {
        return html.replace('<!--articles:head-->', articlesIndexHead()).replace('<!--articles:body-->', articlesIndexHtml())
      }
      if (!html.includes('<!--article:head-->')) return html
      const slug = html.match(/data-slug="([^"]*)"/)?.[1]
      // articulos/plantilla.html: filled per request by src/server.js.
      if (!slug) return html
      const article = findArticle(slug)
      if (!article) throw new Error(`articulos: no article "${slug}" in src/lib/articles.js`)
      return html.replace('<!--article:head-->', articleHead(article)).replace('<!--article:body-->', articleHtml(article))
    },
  }
}

// The campaign landings, /redes/<slug>/ (<!--campaign:*-->, lib/campanas.js):
// reached only from their ads, so they ask search engines not to list them.
function campaignsSeo() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  return {
    name: 'andrho-campaigns-seo',
    transformIndexHtml(html) {
      if (!html.includes('<!--campaign:head-->')) return html
      const c = findCampaign(html.match(/data-slug="([^"]*)"/)?.[1])
      if (!c) throw new Error('redes: unknown campaign')
      const url = `${SITE.url}${campaignUrl(c)}`
      const head = [
        `<title>${esc(c.title)} | AndRho</title>`,
        `<meta name="description" content="${esc(c.sub)}" />`,
        `<meta name="robots" content="noindex, follow" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:locale" content="${SITE.locale}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:title" content="${esc(c.title)}" />`,
        `<meta property="og:description" content="${esc(c.sub)}" />`,
        `<meta property="og:image" content="${SITE.ogImage}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ].join('\n')
      const body = `<main class="seo-fallback"><p><a href="/">AndRho</a></p><h1>${esc(c.title)}</h1><p>${esc(c.sub)}</p><ul>${c.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` +
        `${c.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}<p><a href="/signup.html?origen=${c.slug}">Empieza gratis</a></p></main>`
      return html.replace('<!--campaign:head-->', head).replace('<!--campaign:body-->', body)
    },
  }
}

// https://vite.dev/config/
// The "software para ___" pages (<!--industry:*-->, src/lib/industries.js).
function industriesSeo() {
  return {
    name: 'andrho-industries-seo',
    transformIndexHtml(html) {
      if (!html.includes('<!--industry:head-->')) return html
      const slug = html.match(/data-slug="([^"]*)"/)?.[1]
      const industry = findIndustry(slug)
      if (!industry) throw new Error(`software-para: no industry "${slug}" in src/lib/industries.js`)
      return html.replace('<!--industry:head-->', industryHead(industry)).replace('<!--industry:body-->', industryHtml(industry))
    },
  }
}

export default defineConfig(({ mode }) => {
  // VITE_ANDRHO_API_URL gets inlined into login.jsx/signup.jsx at build time
  // (see web/.env.example, src/lib/authApi.js) -- the browser calls it
  // directly. A Railway *private*-network hostname (*.railway.internal)
  // parses as a perfectly valid URL but only resolves inside Railway's
  // network, never from a user's browser: it would build successfully and
  // then fail every login/signup with a generic "No se pudo conectar con el
  // servidor" that's very hard to trace back to this. Fail the build instead.
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const apiUrl = env.VITE_ANDRHO_API_URL
  if (apiUrl && apiUrl.includes('.railway.internal')) {
    throw new Error(
      `VITE_ANDRHO_API_URL ("${apiUrl}") is a Railway *private*-network hostname (*.railway.internal). ` +
        'It will build fine but browsers cannot resolve it, so login.html/signup.html will fail every ' +
        "request with a network error. Use andrho-api's PUBLIC domain instead (Settings -> Networking -> " +
        'Generate Domain on that service).',
    )
  }

  return {
    plugins: [react(), tailwindcss(), trackerTag(env), landingSeo(), legalPages(), articlesSeo(), industriesSeo(), campaignsSeo()],
    build: {
      rollupOptions: {
        input: {
          main: resolvePath('./index.html'),
          login: resolvePath('./login.html'),
          signup: resolvePath('./signup.html'),
          acceptInvite: resolvePath('./accept-invite.html'),
          // Campaign/keyword traffic about selling through lives (founder/marketing.md).
          vendeEnVivo: resolvePath('./vende-en-vivo/index.html'),
          // "Conectar Meta": the single-use link to connect Facebook (andrho-api meta_connect.go).
          conectarMeta: resolvePath('./conectar/meta/index.html'),
          // Legal pages Meta checks (App Review, business verification).
          privacidad: resolvePath('./privacidad/index.html'),
          terminos: resolvePath('./terminos/index.html'),
          eliminarDatos: resolvePath('./eliminar-datos/index.html'),
          articles: resolvePath('./articulos/index.html'),
          'article-template': resolvePath('./articulos/plantilla.html'),
          // One page per business type: software-para/<slug>.html.
          ...Object.fromEntries(INDUSTRIES.map((i) => [`industry-${i.slug}`, resolvePath(`./software-para/${i.slug}.html`)])),
          // One page per kind of ad: redes/<slug>/ (lib/campanas.js).
          ...Object.fromEntries(CAMPAIGNS.map((c) => [`redes-${c.slug}`, resolvePath(`./redes/${c.slug}/index.html`)])),
          // One page per article: articulos/<slug>.html (copy an existing one).
          ...Object.fromEntries(ARTICLES.map((a) => [`article-${a.slug}`, resolvePath(`./articulos/${a.slug}.html`)])),
        },
      },
    },
  }
})
