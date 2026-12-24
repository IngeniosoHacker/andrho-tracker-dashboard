// Articles (andrho.com/articulos/): SEO content written from AndRho's point
// of view. Each article is data — blocks of text — so the React pages
// (src/articles.jsx, src/article.jsx) and the static HTML that vite.config.js
// injects for crawlers without JavaScript (articleHtml, articlesIndexHtml)
// always say the same thing.
//
// Two sources: ARTICLES (built into static pages from content/articulos/*.md
// by scripts/build-articles.mjs, which runs before every build) and the
// articles uploaded from the dashboard (Web > Artículos), which andrho-api
// serves as Markdown and lib/remoteArticles.js turns into this same shape
// (fromApi). The site lists both; on the same slug, the built one wins.
//
// Adding a built article: add a .md to content/articulos/ with
// "status: publicado" and a date, and build. Uploaded articles need nothing:
// src/server.js renders them from articulos/plantilla.html.
//
// Blocks: { p }, { h2 }, { h3 }, { ul: [...] }, { ol: [...] }, { quote },
// { table: { head: [...], rows: [[...]] } }. Inline text supports **bold**
// and [links](url).
import { SITE } from './seo.js'
import { markdownToBlocks, readingMinutes } from './markdown.js'
import GENERATED from './articles.data.js'

export const ARTICLES = GENERATED

export const articleUrl = (a) => a.path || `/articulos/${a.slug}.html`
export const findArticle = (slug) => ARTICLES.find((a) => a.slug === slug)

// An andrho-api article (GET /public/sites/:siteId/articles[/:slug]) in the
// shape above. List responses carry no body, so `body` is [] there.
export function fromApi(a) {
  return {
    slug: a.slug,
    title: a.title,
    description: a.description,
    date: (a.published_at || a.created_at || '').slice(0, 10),
    author: a.author || 'Equipo AndRho',
    readingMinutes: readingMinutes(a.word_count),
    tags: a.tags || [],
    keywords: a.keywords || [],
    path: a.path || '',
    body: a.body ? markdownToBlocks(a.body).blocks : [],
  }
}

// Built articles plus uploaded ones, newest first; a built article wins
// over an uploaded one with the same slug.
export function mergeArticles(remote) {
  const bySlug = new Map((remote || []).map((a) => [a.slug, a]))
  for (const a of ARTICLES) bySlug.set(a.slug, a)
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date) || (a.order || 99) - (b.order || 99))
}

export const formatDate = (iso) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

// Inline markup → tokens: { text } | { bold } | { link, href }.
export function inline(text) {
  const tokens = []
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) tokens.push({ text: text.slice(last, m.index) })
    if (m[1] !== undefined) tokens.push({ bold: m[1] })
    // Links come from uploaded Markdown too: web, relative, anchors and mail only.
    else tokens.push({ link: m[2], href: /^(https?:\/\/|\/|#|mailto:)/i.test(m[3]) ? m[3] : '#' })
    last = re.lastIndex
  }
  if (last < text.length) tokens.push({ text: text.slice(last) })
  return tokens
}

// — Static HTML for crawlers (see vite.config.js) —————————————————————

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const inlineHtml = (text) =>
  inline(text)
    .map((t) => (t.bold ? `<strong>${esc(t.bold)}</strong>` : t.link ? `<a href="${esc(t.href)}">${esc(t.link)}</a>` : esc(t.text)))
    .join('')

function blockHtml(b) {
  if (b.p) return `<p>${inlineHtml(b.p)}</p>`
  if (b.h2) return `<h2>${esc(b.h2)}</h2>`
  if (b.h3) return `<h3>${esc(b.h3)}</h3>`
  if (b.quote) return `<blockquote>${inlineHtml(b.quote)}</blockquote>`
  if (b.ul) return `<ul>${b.ul.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</ul>`
  if (b.ol) return `<ol>${b.ol.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</ol>`
  if (b.table)
    return `<table><thead><tr>${b.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows
      .map((r) => `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>`
  return ''
}

function headTags({ title, description, url, type, jsonLd }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${SITE.ogImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${SITE.ogImage}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n')
}

const INDEX_TITLE = 'Artículos de AndRho | Consejos para iniciar, vender en línea y hacer crecer tu negocio'
const INDEX_DESCRIPTION =
  'Guías prácticas del equipo de AndRho para negocios en Guatemala: cómo iniciar un negocio, vender en línea y por redes, facturar con FEL, controlar el inventario, poner precios y decidir con datos.'

// "## Preguntas frecuentes" followed by "### question" + paragraphs becomes
// a FAQPage in the article's JSON-LD: search engines and AI assistants quote
// question/answer pairs directly.
const plain = (text) => inline(text).map((t) => t.bold ?? t.link ?? t.text).join('')
export function articleFaq(blocks) {
  const start = blocks.findIndex((b) => b.h2 && /preguntas frecuentes/i.test(b.h2))
  if (start < 0) return []
  const faq = []
  for (const b of blocks.slice(start + 1)) {
    if (b.h2) break
    if (b.h3) faq.push({ q: b.h3, a: [] })
    else if (faq.length && b.p) faq[faq.length - 1].a.push(plain(b.p))
  }
  return faq.filter((f) => f.a.length)
}

export function articleHead(a) {
  const url = `${SITE.url}${articleUrl(a)}`
  const faq = articleFaq(a.body)
  return headTags({
    title: `${a.title} | AndRho`,
    description: a.description,
    url,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: a.title,
          description: a.description,
          datePublished: a.date,
          inLanguage: 'es-GT',
          keywords: [...(a.keywords || []), ...a.tags].join(', '),
          mainEntityOfPage: url,
          image: SITE.ogImage,
          author: { '@type': 'Organization', name: a.author, url: SITE.url },
          publisher: { '@type': 'Organization', name: SITE.name, logo: { '@type': 'ImageObject', url: `${SITE.url}/images/logo/andrho-mark.png` } },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE.url}/` },
            { '@type': 'ListItem', position: 2, name: 'Artículos', item: `${SITE.url}/articulos/` },
            { '@type': 'ListItem', position: 3, name: a.title, item: url },
          ],
        },
        ...(faq.length
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.join(' ') } })),
              },
            ]
          : []),
      ],
    },
  })
}

export function articleHtml(a) {
  return `
<article class="seo-fallback">
  <p><a href="/">AndRho</a> › <a href="/articulos/">Artículos</a></p>
  <h1>${esc(a.title)}</h1>
  <p>${esc(a.author)} · <time datetime="${a.date}">${formatDate(a.date)}</time> · ${a.readingMinutes} min de lectura</p>
  ${a.body.map(blockHtml).join('\n  ')}
</article>`
}

// The index's head and body are wrapped in <!--articles:*:start/end-->
// markers so src/server.js can re-render them with the uploaded articles.
export function articlesIndexHead(list = ARTICLES) {
  return `<!--articles:head:start-->\n${headTags({
    title: INDEX_TITLE,
    description: INDEX_DESCRIPTION,
    url: `${SITE.url}/articulos/`,
    type: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'Artículos de AndRho',
      url: `${SITE.url}/articulos/`,
      inLanguage: 'es-GT',
      blogPost: list.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: `${SITE.url}${articleUrl(a)}`, datePublished: a.date })),
    },
  })}\n<!--articles:head:end-->`
}

export function articlesIndexHtml(list = ARTICLES) {
  return `<!--articles:body:start-->
<main class="seo-fallback">
  <h1>Artículos</h1>
  <p>${esc(INDEX_DESCRIPTION)}</p>
  <ul>
    ${list.map((a) => `<li><a href="${articleUrl(a)}">${esc(a.title)}</a> — ${esc(a.description)}</li>`).join('\n    ')}
  </ul>
</main>
<!--articles:body:end-->`
}
