// Single source for the landing's search/AI-search content (SEO + GEO).
//
// The landing is a client-rendered React app, and most AI crawlers (GPTBot,
// ClaudeBot, PerplexityBot...) don't run JavaScript. So besides the meta tags,
// vite.config.js injects into index.html at build time:
//   - JSON-LD (Organization, WebSite, SoftwareApplication, FAQPage)
//   - a static, semantic copy of the page inside #root (replaced by React on
//     load; hidden for JS browsers to avoid a flash, readable by everyone else)
// The visible FAQ (Footer.jsx), the AI flow (IaConCriterio.jsx), the services
// (TodoEnUnaCuenta.jsx) and the Creators glossary (Creators.jsx) read their
// copy from here too, so the schema and the static copy always match what's
// on the page.
// The landing's message. VITE_LANDING=facebook (set only on the dev service
// until the owner approves it for andrho.com) is the temporary rebrand about
// selling on social media: posts, marketing and live sales. It never
// touches the hero (Hero.jsx): that one doesn't change. It changes copy and
// illustrations, here and in the sections that read LANDING_FACEBOOK; unset keeps the
// approved landing, so ending the campaign is removing the variable. Read from import.meta.env in the
// app and from process.env when vite.config.js imports this file.
const ENV = (typeof import.meta !== 'undefined' && import.meta.env) || (typeof process !== 'undefined' && process.env) || {}
export const LANDING_FACEBOOK = ENV.VITE_LANDING === 'facebook'

export const SITE = {
  url: 'https://andrho.com',
  name: 'AndRho',
  locale: 'es_GT',
  title: LANDING_FACEBOOK
    ? 'AndRho: vende por Facebook e Instagram, con tus lives, publicaciones e inventario en un solo lugar'
    : 'AndRho: análisis de datos con IA para negocios de todo tipo y tamaño',
  description: LANDING_FACEBOOK
    ? 'Para negocios que venden por redes en Guatemala. AndRho aparta y confirma los pedidos de tus lives, te sugiere qué publicar y cuándo, publica lo que apruebas y mantiene tu inventario al día.'
    : 'Para negocios de todo tipo y tamaño, del emprendimiento a la empresa con varias sucursales. AndRho unifica tu ERP y tu marketing, los analiza con estadística y la IA te los traduce en decisiones claras.',
  ogImage: 'https://andrho.com/images/og/andrho-og.png',
  instagram: 'https://www.instagram.com/andrho.app/',
  instagramHandle: '@andrho.app',
  whatsapp: 'https://wa.me/19148889560',
  phone: '+1 (914) 888-9560',
  github: 'https://github.com/IngeniosoHacker/andrho',
}

// The business behind AndRho exactly as the SAT's RTU says (NIT 7600917,
// establishment 4 "ANDRHO"): Meta checks the site's footer and legal pages
// against it to verify the business. Only what the RTU makes public about the
// establishment; never the owner's personal data (CUI, birth date, emails).
export const LEGAL = {
  owner: 'Jaime Muralles Santos',
  nit: '7600917',
  tradeName: 'AndRho',
  address: 'Kilómetro 15.5 Carretera Antigua a San Pedro Ayampuc, 1-223, zona 0, Aldea El Pinalito, San Pedro Ayampuc, Guatemala',
  phone: '+502 4007-1032',
  phoneHref: 'tel:+50240071032',
}

const FAQ_GENERAL = [
  {
    q: '¿Qué es AndRho?',
    a: 'AndRho es una plataforma de análisis de datos que se adapta a negocios de cualquier tipo y tamaño, desde quien vende por redes hasta empresas con varias sucursales o varias empresas. Unifica la información de las distintas áreas de tu empresa — principalmente el ERP y el marketing —, la analiza de forma constante con modelos estadísticos y matemáticos, y usa inteligencia artificial para interpretar los resultados y explicártelos en lenguaje claro.',
  },
  {
    q: '¿Tengo que cambiar mi ERP o los sistemas que ya uso?',
    a: 'No. AndRho se adapta a tu operación: se conecta a las herramientas que ya usas y unifica su información, en lugar de obligarte a migrar a un sistema nuevo.',
  },
  {
    q: '¿Para qué tipo de negocios es AndRho?',
    a: 'Para cualquier tipo y tamaño de negocio. AndRho se configura según tu giro y tu escala: emprendimientos que venden por redes, comercios y retail, restaurantes, servicios, construcción, manufactura, logística y salud, y empresas con varias sucursales, cientos de usuarios o varias empresas. Los planes crecen contigo, de una sucursal a ilimitadas.',
  },
  {
    q: '¿AndRho usa agentes de inteligencia artificial?',
    a: 'No. AndRho no usa agentes autónomos: el análisis lo hacen modelos estadísticos y matemáticos sobre tus datos unificados. La inteligencia artificial se usa para interpretar esos resultados y servirte de traductor, y para hacer cambios visuales dentro del sistema. Ninguna sugerencia se ejecuta sin tu aprobación.',
  },
  {
    q: '¿AndRho también hace mi sitio web, mis redes y mi ERP?',
    a: 'Sí. Con tu cuenta de AndRho puedes pedir el desarrollo de tu sitio web, el manejo de tus redes sociales, la implementación de Odoo como ERP y la adquisición del hardware especializado que necesites (puntos de venta, lectores, impresoras). Todo queda conectado a tu panel.',
  },
  {
    q: '¿Qué es un Creator de AndRho?',
    a: 'Un Creator es un diseñador o programador suscrito a la plataforma. Recibe tareas que nacen de las sugerencias que tú aceptas o de tus requerimientos directos; AndRho se las muestra a los Creators disponibles que mejor encajan, y ellos deciden si las aceptan. El tiempo de entrega se gestiona dentro de AndRho.',
  },
  {
    q: '¿AndRho mide si mi negocio aparece en Google, ChatGPT y otras IA?',
    a: 'Sí. El panel incluye el tráfico de buscadores con sus palabras clave orgánicas y una sección de Visibilidad IA: cuántas veces los rastreadores de IA visitan tu sitio, cuántas visitas llegan desde asistentes como ChatGPT o Perplexity, su tendencia diaria y una meta mensual. También revisa si tu sitio está preparado para buscadores e IA (robots.txt, sitemap, llms.txt, datos estructurados y contenido legible sin JavaScript).',
  },
  {
    q: '¿Ya puedo usar AndRho?',
    a: 'Sí, en beta y gratis mientras dure. AndRho sigue en desarrollo y el avance es público, commit por commit, en andrho.com. Para empezar, pulsa Continuar: describes tu negocio o respondes unas preguntas, eliges tu paquete y preparamos tus servicios. La conexión con WhatsApp, Facebook e Instagram se activa cuando Meta apruebe a AndRho.',
  },
]

// The rebrand's own questions, before the general ones. What isn't live yet
// (Meta's approval) or isn't possible (Marketplace) says so.
const FAQ_REDES = [
  {
    q: '¿Qué hace AndRho por mis ventas en redes?',
    a: 'Tres cosas, conectadas a tu inventario. En tus lives, aparta el artículo para quien comenta primero, lo confirma por Messenger y arma la tarjeta de envío. En tu marketing, te sugiere qué producto publicar, qué día y en qué formato, y lo publica en tu página de Facebook y en Instagram cuando lo apruebas. Y mantiene tu catálogo de Meta con los productos de tu ERP.',
  },
  {
    q: '¿AndRho publica sin preguntarme?',
    a: 'No. Ves el texto exacto y las fotos antes de aprobar, y nada sale en tu página ni en tu Instagram sin tu visto bueno.',
  },
  {
    q: '¿Qué necesito para conectar mis redes?',
    a: 'Una página de Facebook que administres; no sirve un perfil personal ni un grupo. Para publicar en Instagram, una cuenta profesional ligada a esa página. Entras con tu Facebook, eliges tu página y listo. La conexión se abre a todos los negocios cuando Meta apruebe a AndRho.',
  },
  {
    q: '¿Cómo funcionan los pedidos por WhatsApp?',
    a: 'Armas una venta con tus productos y sus opciones: tamaño, sabor, extras. Su enlace va en tu publicación; quien lo toca abre un chat con tu número y completa el pedido con botones, sin instalar nada. Al confirmar, la venta entra a tu ERP. Sirve para menús de restaurante y productos que se personalizan. El pago lo recibes tú, como lo haces hoy.',
  },
  {
    q: '¿Funciona con TikTok?',
    a: 'Sí, con el enlace de WhatsApp en tu perfil. TikTok no deja que otras apps lean los comentarios de un live, así que ahí AndRho no aparta por comentario.',
  },
  {
    q: '¿También vende en vivo por Instagram o publica en Marketplace?',
    a: 'Las ventas en vivo empiezan con Facebook; Instagram viene después. Meta no permite publicar en Marketplace de forma automática, así que AndRho te deja cada anuncio listo para copiar y pegar.',
  },
  {
    q: '¿Qué plan necesito para vender por redes?',
    a: 'Cualquiera: Facebook, Instagram, la venta en vivo y los pedidos por WhatsApp vienen en todos los planes, desde Base. Los planes cambian en sucursales, pedidos y facturas al mes. AndRho no cobra comisión por venta.',
  },
]

export const FAQ = LANDING_FACEBOOK ? [...FAQ_REDES, ...FAQ_GENERAL] : FAQ_GENERAL

// How it works, in three steps (ComoFunciona.jsx and the static copy).
export const STEPS_REDES = [
  { title: 'Conecta', art: 'conecta', body: 'Entras con tu Facebook y eliges tu página. Tus productos, precios y existencias viven en tu inventario de AndRho.' },
  { title: 'Publica', art: 'publica', body: 'AndRho te sugiere qué producto publicar, qué día y en qué formato. Lo apruebas y sale en tu página y en Instagram.' },
  { title: 'Vende en vivo', art: 'enVivo', body: 'El primer comentario aparta, el comprador confirma por Messenger y tú terminas el live con los envíos listos.' },
]

// Business activities cycled in the "Relájate" window ("Encárgate de …").
// The last one is the joke.
export const ACTIVITIES = ['vender', 'construir', 'cocinar', 'diseñar', 'enseñar', 'atender a tus clientes', '¿estafar?']

// The monitoring → execution flow (IaConCriterio.jsx). `who` = who does the
// step; the AI only owns one of them.
const FLOW_GENERAL = [
  { title: 'Monitorea', who: 'Modelos', body: 'Revisamos tu ERP, tu sitio y tus redes de forma constante.' },
  { title: 'Analiza', who: 'Modelos', body: 'Estadística real: tendencias, demanda, precios e inventario.' },
  { title: 'Sugiere', who: 'IA', body: 'La IA traduce el resultado en una propuesta clara.' },
  { title: 'Aceptas', who: 'Tú', body: 'Nada se ejecuta sin tu visto bueno. Puedes añadir notas.' },
  { title: 'Ejecuta', who: 'Creators', body: 'Diseñadores y programadores reales lo hacen a tiempo.' },
]

const FLOW_REDES = [
  { title: 'Monitorea', who: 'Modelos', body: 'Revisamos tu inventario y cómo responde tu público en redes.' },
  { title: 'Analiza', who: 'Modelos', body: 'Qué producto se mueve, qué día y qué formato te funciona mejor.' },
  { title: 'Sugiere', who: 'IA', body: 'La IA escribe la propuesta: producto, texto, fecha y canal.' },
  { title: 'Aceptas', who: 'Tú', body: 'Ves el texto exacto. Nada se publica sin tu visto bueno.' },
  { title: 'Publica', who: 'AndRho', body: 'Sale en tu página y en Instagram, ahora o a la hora programada.' },
]

export const FLOW = LANDING_FACEBOOK ? FLOW_REDES : FLOW_GENERAL

// What one AndRho account covers besides the panel (TodoEnUnaCuenta.jsx).
const SERVICES_GENERAL = [
  {
    id: 'web',
    title: 'Sitio web',
    body: 'Diseñamos y desarrollamos tu sitio, listo para Google y para las inteligencias artificiales.',
    tags: ['SEO', 'llms.txt', 'Tracker'],
  },
  {
    id: 'redes',
    title: 'Redes sociales',
    body: 'Contenido, campañas y publicación en Instagram, Facebook y WhatsApp Business.',
    tags: ['Meta', 'Campañas', 'Calendario'],
  },
  {
    id: 'erp',
    title: 'ERP con Odoo',
    body: 'Implementamos Odoo: ventas, inventario, facturación y CRM, conectados a tu panel.',
    tags: ['Inventario', 'Facturación', 'CRM'],
  },
  {
    id: 'hardware',
    title: 'Hardware',
    body: 'Conseguimos el equipo especializado para AndRho: puntos de venta, lectores, impresoras y sensores.',
    tags: ['POS', 'Escáneres', 'Sensores'],
  },
]

// Same ids (TodoEnUnaCuenta.jsx picks the icon by id), social selling first.
const SERVICES_REDES = [
  {
    id: 'redes',
    title: 'Marketing en redes',
    body: 'Sugerencias de qué publicar y cuándo, publicación en Facebook e Instagram y métricas de lo que funciona.',
    tags: ['Publicaciones', 'Catálogo', 'Métricas'],
  },
  {
    id: 'vivo',
    title: 'Lives y WhatsApp',
    body: 'Aparta en tu live de Facebook y toma pedidos con opciones en tu WhatsApp, desde cualquier publicación.',
    tags: ['Lives', 'Pedidos', 'Envíos'],
  },
  {
    id: 'erp',
    title: 'Inventario y ERP',
    body: 'Productos, existencias, clientes y facturación en Odoo, conectados a tus redes y a tu panel.',
    tags: ['Inventario', 'Facturación', 'CRM'],
  },
  SERVICES_GENERAL[0],
]

export const SERVICES = LANDING_FACEBOOK ? SERVICES_REDES : SERVICES_GENERAL

// Small glossary under the Creators timeline (Creators.jsx).
export const CREATOR_TERMS = [
  { term: 'Creator', body: 'Diseñador o programador suscrito a AndRho que recibe tareas de negocios reales.' },
  { term: 'Match', body: 'AndRho muestra cada tarea a los Creators disponibles que mejor encajan con ella.' },
  { term: 'Aprobación', body: 'Tú aceptas cada sugerencia y puedes dejar notas antes de que alguien trabaje.' },
  { term: 'A tiempo', body: 'Cada tarea tiene fecha de entrega y AndRho gestiona el tiempo de principio a fin.' },
]

export function jsonLd() {
  const org = {
    '@type': 'Organization',
    '@id': `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/images/logo/andrho-mark.png`,
    sameAs: [SITE.instagram, SITE.github],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+1-914-888-9560',
      availableLanguage: ['es', 'en'],
    },
    areaServed: { '@type': 'Country', name: 'Guatemala' },
    description: SITE.description,
  }
  const audience = {
    '@type': 'BusinessAudience',
    audienceType: 'Negocios de cualquier tipo y tamaño: emprendimientos, comercios, restaurantes, servicios, construcción, manufactura, logística, salud y empresas con varias sucursales o varias empresas',
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.name,
        inLanguage: 'es-GT',
        publisher: { '@id': org['@id'] },
      },
      {
        '@type': 'SoftwareApplication',
        name: SITE.name,
        url: SITE.url,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'es',
        description: SITE.description,
        audience,
        featureList: [
          'Se adapta a negocios de cualquier tipo y tamaño, con planes de una a 15 sucursales y todo el software en cada uno',
          'Unificación de los datos del ERP y del marketing en un solo panel',
          'Análisis constante con modelos estadísticos y matemáticos',
          'Interpretación de resultados en lenguaje claro con inteligencia artificial',
          'Cambios visuales dentro del sistema asistidos por inteligencia artificial',
          'Reportes de ventas, inventarios, marketing y KPIs',
          'Tráfico de buscadores, palabras clave orgánicas y visibilidad en inteligencia artificial',
          'Sugerencias que se ejecutan solo con la aprobación del cliente',
          'Red de Creators (diseñadores y programadores) que ejecutan las tareas',
          ...SERVICES.map((s) => `${s.title}: ${s.body}`),
        ],
        publisher: { '@id': org['@id'] },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Plain semantic HTML mirroring the landing's copy, for crawlers without JS.
export function staticLandingHtml() {
  return `
<main class="seo-fallback">
  <h1>AndRho: análisis de datos con inteligencia artificial para negocios de todo tipo y tamaño</h1>
  <p>Conecta y entiende tu negocio. AndRho es el centro de control que unifica tu ERP, tu marketing y tu equipo, lo analiza con modelos estadísticos y, con inteligencia artificial, te lo traduce en decisiones, no en más pestañas. Así que relájate: la plataforma se adapta a tu operación, sea un emprendimiento o una empresa con varias sucursales.</p>
  <p>AndRho está en beta abierta. <a href="/signup.html">Continuar</a> · <a href="/#progreso">Avance en vivo</a> · <a href="/articulos/">Artículos</a></p>
  <section>
${LANDING_FACEBOOK ? `    <h2>Tu negocio, en todas partes</h2>
    <p>Sitio web, página de Facebook, Instagram, TikTok y WhatsApp, conectados a tu inventario: lo que vendes en un lado se descuenta en todos. Para postres, ropa, hamburguesas o cualquier negocio.</p>
  </section>
  <section>
    <h2>Ventas en vivo en Facebook y TikTok</h2>
    <p>En Facebook, el primero que comenta se lo lleva: AndRho lee los comentarios del live, aparta, confirma por Messenger y arma las tarjetas de envío. En TikTok, tu enlace lleva a un pedido por WhatsApp; TikTok no deja que otras apps lean los comentarios de un live.</p>
  </section>
  <section>
    <h2>Pedidos por WhatsApp</h2>
    <p>Tu cliente arma su pedido tocando opciones: tamaño, sabor, talla o extras. Sirve para menús de restaurante, pasteles por encargo y ropa por tallas. Al confirmar, la venta entra a tu inventario.</p>` : `    <h2>Relájate: vende en vivo por Facebook e Instagram</h2>
    <p>Tú haces el live. AndRho aparta con el primer comentario, confirma por Messenger y arma tus envíos. <a href="/vende-en-vivo/">Vende en vivo con AndRho</a></p>`}
  </section>
  <section>
    <h2>Cómo funciona AndRho</h2>
    <ol>
${LANDING_FACEBOOK ? STEPS_REDES.map((x) => `      <li><strong>${esc(x.title)}:</strong> ${esc(x.body)}</li>\n`).join('') : `      <li><strong>Unifica:</strong> juntamos los datos de tu ERP y de tu marketing (ventas, inventario, sitio web, campañas) en un solo lugar.</li>
      <li><strong>Analiza:</strong> modelos estadísticos y matemáticos revisan tus datos de forma constante para encontrar tendencias, patrones y alertas.</li>
      <li><strong>Entiende:</strong> la inteligencia artificial traduce esos resultados a lenguaje claro: qué se vende, qué falta y qué conviene hacer.</li>
`}    </ol>
  </section>
  <section>
    <h2>IA con criterio, no a lo loco</h2>
    <p>La IA no adivina tus números ni decide por ti. Cada paso lo hace quien mejor lo sabe hacer.</p>
    <ol>
      ${FLOW.map((f) => `<li><strong>${esc(f.title)} (${esc(f.who)}):</strong> ${esc(f.body)}</li>`).join('\n      ')}
    </ol>
  </section>
  <section>
    <h2>${LANDING_FACEBOOK ? 'Se adapta a cómo vendes' : 'Software que se adapta a tu operación'}</h2>
    <p>${LANDING_FACEBOOK ? 'El cuaderno, los mensajes y el inventario casi nunca cuadran. AndRho une tus redes con tu inventario y se adapta a tu forma de vender.' : 'Sincronizar la vida real con el sistema a veces es imposible. Por eso AndRho se adapta a cómo ya trabaja tu negocio, en lugar de obligarte a cambiar.'}</p>
  </section>
  <section>
    <h2>${LANDING_FACEBOOK ? 'Una cuenta, todas tus ventas' : 'Una cuenta, todo tu negocio'}</h2>
    <p>Además del panel, con tu cuenta de AndRho construimos y operamos las piezas que tu negocio necesita:</p>
    <ul>
      ${SERVICES.map((s) => `<li><strong>${esc(s.title)}:</strong> ${esc(s.body)}</li>`).join('\n      ')}
    </ul>
  </section>
  <section>
    <h2>Que no te deje la nave</h2>
    <p>Estamos por despegar. Cuéntanos de tu negocio, elige tu paquete y <a href="/signup.html">sube a bordo de AndRho</a>: es gratis mientras dure la beta.</p>
  </section>
  <section>
    <h2>Creators: personas reales, a tiempo</h2>
    <p>Las tareas nacen de las sugerencias que aceptas o de tus requerimientos directos. AndRho las muestra a los Creators disponibles que mejor encajan; cada uno decide si la acepta.</p>
    <dl>
      ${CREATOR_TERMS.map((c) => `<dt>${esc(c.term)}</dt><dd>${esc(c.body)}</dd>`).join('\n      ')}
    </dl>
  </section>
  <section>
    <h2>Preguntas frecuentes</h2>
    ${FAQ.map(({ q, a }) => `<h3>${esc(q)}</h3>\n    <p>${esc(a)}</p>`).join('\n    ')}
  </section>
  <section>
    <h2>Contacto</h2>
    <p>WhatsApp: <a href="${SITE.whatsapp}">${esc(SITE.phone)}</a> · Instagram: <a href="${SITE.instagram}">${esc(SITE.instagramHandle)}</a></p>
  </section>
<footer>
    <p>${esc(LEGAL.tradeName)} es un establecimiento de ${esc(LEGAL.owner)} · NIT ${esc(LEGAL.nit)} · ${esc(LEGAL.address)} · Teléfono ${esc(LEGAL.phone)}</p>
    <p><a href="/privacidad/">Política de privacidad</a> · <a href="/terminos/">Términos de servicio</a> · <a href="/eliminar-datos/">Eliminación de datos</a></p>
  </footer>
</main>`
}
