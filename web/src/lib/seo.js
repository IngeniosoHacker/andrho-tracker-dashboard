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
// until the owner approves it for andrho.com) shows "Administra tu negocio en
// Facebook…"; unset keeps the approved one. Read from import.meta.env in the
// app and from process.env when vite.config.js imports this file.
const ENV = (typeof import.meta !== 'undefined' && import.meta.env) || (typeof process !== 'undefined' && process.env) || {}
export const LANDING_FACEBOOK = ENV.VITE_LANDING === 'facebook'

export const SITE = {
  url: 'https://andrho.com',
  name: 'AndRho',
  locale: 'es_GT',
  title: LANDING_FACEBOOK
    ? 'AndRho: administra tu negocio en Facebook e Instagram desde un solo lugar'
    : 'AndRho: análisis de datos con IA para negocios de todo tipo y tamaño',
  description: LANDING_FACEBOOK
    ? 'Tu inventario, tus precios y tus clientes en tu ERP; tu página, Instagram, tu catálogo y tus lives como el canal. AndRho te sugiere qué publicar y cuándo, tú lo apruebas y AndRho lo hace.'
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

export const FAQ = [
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

// Business activities cycled in the "Relájate" window ("Encárgate de …").
// The last one is the joke.
export const ACTIVITIES = ['vender', 'construir', 'cocinar', 'diseñar', 'enseñar', 'atender a tus clientes', '¿estafar?']

// The monitoring → execution flow (IaConCriterio.jsx). `who` = who does the
// step; the AI only owns one of them.
export const FLOW = [
  { title: 'Monitorea', who: 'Modelos', body: 'Revisamos tu ERP, tu sitio y tus redes de forma constante.' },
  { title: 'Analiza', who: 'Modelos', body: 'Estadística real: tendencias, demanda, precios e inventario.' },
  { title: 'Sugiere', who: 'IA', body: 'La IA traduce el resultado en una propuesta clara.' },
  { title: 'Aceptas', who: 'Tú', body: 'Nada se ejecuta sin tu visto bueno. Puedes añadir notas.' },
  { title: 'Ejecuta', who: 'Creators', body: 'Diseñadores y programadores reales lo hacen a tiempo.' },
]

// What one AndRho account covers besides the panel (TodoEnUnaCuenta.jsx).
export const SERVICES = [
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
          'Se adapta a negocios de cualquier tipo y tamaño, con planes de una sucursal a ilimitadas',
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
    <h2>Relájate: vende en vivo por Facebook e Instagram</h2>
    <p>Tú haces el live. AndRho aparta con el primer comentario, confirma por Messenger y arma tus envíos. <a href="/vende-en-vivo/">Vende en vivo con AndRho</a></p>
  </section>
  <section>
    <h2>Cómo funciona AndRho</h2>
    <ol>
      <li><strong>Unifica:</strong> juntamos los datos de tu ERP y de tu marketing (ventas, inventario, sitio web, campañas) en un solo lugar.</li>
      <li><strong>Analiza:</strong> modelos estadísticos y matemáticos revisan tus datos de forma constante para encontrar tendencias, patrones y alertas.</li>
      <li><strong>Entiende:</strong> la inteligencia artificial traduce esos resultados a lenguaje claro: qué se vende, qué falta y qué conviene hacer.</li>
    </ol>
  </section>
  <section>
    <h2>IA con criterio, no a lo loco</h2>
    <p>La IA no adivina tus números ni decide por ti. Cada paso lo hace quien mejor lo sabe hacer.</p>
    <ol>
      ${FLOW.map((f) => `<li><strong>${esc(f.title)} (${esc(f.who)}):</strong> ${esc(f.body)}</li>`).join('\n      ')}
    </ol>
  </section>
  <section>
    <h2>Software que se adapta a tu operación</h2>
    <p>Sincronizar la vida real con el sistema a veces es imposible. Por eso AndRho se adapta a cómo ya trabaja tu negocio, en lugar de obligarte a cambiar.</p>
  </section>
  <section>
    <h2>Una cuenta, todo tu negocio</h2>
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
