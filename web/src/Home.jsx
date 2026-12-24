import { createRef, useEffect, useRef, useState } from 'react'
import SiteHeader from './components/landing/SiteHeader.jsx'
import MobileHeader from './components/landing/MobileHeader.jsx'
import PixelStarfield from './components/ui/PixelStarfield.jsx'
import Hero from './components/sections/Hero.jsx'
import HeroMorph from './components/landing/HeroMorph.jsx'
import useScrollProgress from './lib/useScrollProgress.js'
import { easeInOutCubic, seg } from './lib/motion.js'
import Precios from './components/sections/Precios.jsx'
import Juego from './components/sections/Juego.jsx'
import Progreso from './components/sections/Progreso.jsx'
import Articulos from './components/sections/Articulos.jsx'
import Footer from './components/sections/Footer.jsx'
import { CREATOR_TERMS, FLOW, LANDING_FACEBOOK, SITE } from './lib/seo.js'
import { MORPH_LENGTH, NAV_LINKS } from './lib/landing.js'
import { money, usePricing } from './lib/pricing.js'
import { redes } from './lib/assets.js'

// The home page, for customers: the hero (as approved, never changes; on
// desktop it folds into the navbar, HeroMorph.jsx) and then every section
// in plain flow, each one a screen at most, dense and
// scannable. "¿Qué necesitas?" sends each visitor straight to what they
// came for; the bar always shows where they are. One responsive page for
// desktop and phones (body text never under 16px on a phone).
//
// The old anchors (#relajate, #adapta, #nave…) still land somewhere: links
// from the hero, the footer and other pages keep working.

const REG = (name) => `/images/registro/${name}.svg`

const NEEDS = [
  { href: '#redes', art: 'redes', title: 'Vender por Facebook, TikTok y WhatsApp', body: 'Aparta en tus lives y recibe pedidos con opciones en tu propio WhatsApp.' },
  { href: '#incluye', art: 'inventario', title: 'Controlar inventario y ventas', body: 'Existencias, caja y sucursales al día, con aviso antes de quedarte sin producto.' },
  { href: '#incluye', art: 'paper', title: 'Facturar con FEL', body: 'La factura electrónica de la SAT viene en todos los planes.' },
  { href: '#precios', art: 'sitio-web', title: 'Tener mi sitio web', body: 'Hecho por Creators, listo para Google y para las inteligencias artificiales.' },
  { href: '#como-funciona', art: 'datos', title: 'Entender mis números', body: 'La IA te dice qué se vende, qué se pierde y qué hacer, en palabras claras.' },
  { href: '#incluye', art: 'crew', title: 'Ordenar a mi equipo', body: 'Usuarios ilimitados con roles, sucursales y personal en obra por WhatsApp.' },
]

const CHANNELS = [
  {
    name: 'Lives de Facebook',
    art: redes.enVivo,
    steps: ['El primer comentario con el nombre del producto lo aparta.', 'El comprador confirma por Messenger con Sí o No.', 'Terminas el live con las tarjetas de envío listas.'],
  },
  {
    name: 'TikTok e Instagram',
    art: redes.publica,
    steps: ['AndRho te sugiere qué publicar, qué día y en qué formato.', 'Apruebas el texto exacto y sale a la hora programada.', 'Tus videos llevan a un enlace de pedido.'],
  },
  {
    name: 'Pedidos por WhatsApp',
    art: redes.conecta,
    steps: ['Pones el enlace de tu venta en cualquier publicación.', 'El cliente elige tamaño, sabor o extras tocando opciones.', 'Al confirmar, el pedido entra a tu sistema y a tu inventario.'],
  },
]

const INCLUDES = [
  { title: 'Ventas y redes', items: ['Venta en vivo por Facebook', 'Pedidos por WhatsApp con opciones', 'Publicaciones sugeridas para Facebook e Instagram', 'Catálogo de Meta al día con tu inventario', 'Tu propio número de WhatsApp'] },
  { title: 'Tu operación', items: ['Inventario en tiempo real', 'Punto de venta y caja', 'Compras y proveedores', 'Sucursales', 'Vencimientos, mermas y producción', 'Envíos y rutas'] },
  { title: 'Factura y finanzas', items: ['Factura electrónica FEL', 'Finanzas y contabilidad', 'Planilla', 'Clientes frecuentes y quién dejó de venir'] },
  { title: 'Tu sitio y tu visibilidad', items: ['Sitio web hecho por Creators', 'SEO para aparecer en Google', 'Visibilidad en ChatGPT y Perplexity', 'Visitas y búsquedas de tu sitio'] },
  { title: 'IA con criterio', items: ['Hallazgos en cada sección de tu panel', 'Sugerencias que tú apruebas', 'Avisos y comandos de AndRho por WhatsApp'] },
  { title: 'Tu equipo', items: ['Usuarios ilimitados con roles', 'Quién está disponible y dónde', 'Personal en obra por WhatsApp', 'Migración de tus datos de Excel u otro sistema'] },
]

const START = [
  ['Cuéntanos de tu negocio', 'Un párrafo o unas preguntas, en unos minutos.'],
  ['Te recomendamos un plan', 'El que tu negocio puede sostener, con lo que de verdad usarías.'],
  ['AndRho prepara todo', 'Tu ERP, tu panel y tus redes; tu sitio si lo pides.'],
]

const H2 = 'font-display text-[2rem] font-bold leading-[1.05] tracking-tight sm:text-5xl'
const LEAD = 'mt-3 max-w-3xl text-lg leading-snug sm:text-xl'

// An anchor for an old section id, so links to it still land here.
const Alias = ({ id }) => <span id={id} aria-hidden="true" className="block scroll-mt-28" />

function Section({ id, light = false, aliases = [], title, lead, children, className = '' }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative z-10 scroll-mt-32 px-5 py-14 sm:px-8 md:scroll-mt-24 lg:px-10 lg:py-24 ${light ? 'bg-[var(--window-bg)] text-[var(--color-ink)]' : 'glass-scope text-white'} ${className}`}
    >
      {/* Light sections fade in and out of the night sky instead of
          cutting it with a hard edge. */}
      {light && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-12 h-12 bg-gradient-to-b from-transparent to-[var(--window-bg)] lg:-top-20 lg:h-20" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-12 h-12 bg-gradient-to-b from-[var(--window-bg)] to-transparent lg:-bottom-20 lg:h-20" />
        </>
      )}
      {aliases.map((a) => <Alias key={a} id={a} />)}
      <div className="reveal mx-auto max-w-6xl">
        <h2 id={`${id}-title`} className={H2}>{title}</h2>
        {lead && <p className={`${LEAD} ${light ? 'text-[var(--color-ink-soft)]' : 'text-white/80'}`}>{lead}</p>}
        {children}
      </div>
    </section>
  )
}

// The section the visitor is reading, for the bar.
function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const seen = new Map()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting)
        setActive(ids.find((id) => seen.get(id)) ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

const SECTION_IDS = NAV_LINKS.map((l) => l.id)

// Sections rise and fade in as they enter the screen (index.css .reveal),
// once; with reduced motion they're simply there.
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// md and up (the phone gets accordions and swipeable rows instead).
function useWide() {
  const q = '(min-width: 768px)'
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

// The phone's section chips, under its bar: every section one tap away,
// the one being read highlighted (and scrolled into view).
function SectionChips({ active }) {
  useEffect(() => {
    const chip = document.getElementById(`chip-${active}`)
    chip?.parentElement?.parentElement?.scrollTo({ left: chip.offsetLeft - 16, behavior: 'smooth' })
  }, [active])
  return (
    <nav aria-label="Secciones" className="sticky top-16 z-40 border-b border-black/10 bg-white/95 backdrop-blur md:hidden">
      <ul className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
        {NAV_LINKS.map((l) => (
          <li key={l.id} className="shrink-0">
            <a
              id={`chip-${l.id}`}
              href={`#${l.id}`}
              aria-current={active === l.id ? 'true' : undefined}
              className={`block rounded-full px-3.5 py-1.5 text-base font-semibold ${active === l.id ? 'bg-[var(--color-ink)] text-white' : 'bg-black/5 text-[var(--color-ink)]'}`}
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

// A row of cards: a grid on desktop, swiped sideways on a phone.
const SWIPE = 'flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 -mx-5 px-5 [scrollbar-width:none] md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0'
const SWIPE_ITEM = 'w-[84%] shrink-0 snap-start md:w-auto'

export default function Home() {
  const [wordRefs] = useState(() => ({ relajate: createRef(), precios: createRef(), adapta: createRef() }))
  const [titleRef] = useState(() => createRef())
  const [navRefs] = useState(() => ({
    logo: createRef(),
    wordmark: createRef(),
    links: Object.fromEntries(NAV_LINKS.map((l) => [l.id, createRef()])),
  }))
  const stageRef = useRef(null)
  const active = useActiveSection(SECTION_IDS)
  const wide = useWide()
  useReveal()
  const t = useScrollProgress(stageRef, MORPH_LENGTH)
  // Desktop: the hero's fold (0 → 1) and the sky going from the hero's
  // white to the night. A phone keeps the hero still under its own bar.
  const morph = wide ? Math.max(0, t / MORPH_LENGTH) : Infinity
  const sky = wide ? easeInOutCubic(seg(morph, 0.2, 0.8)) : 1
  const { plans } = usePricing()
  const from = plans[0]

  return (
    <div className="antialiased">
      <PixelStarfield mix={sky} />
      <div className="hidden md:block">
        <SiteHeader morph={morph} activeId={morph >= 1 ? active : null} refs={navRefs} />
      </div>
      <MobileHeader className="md:hidden" />
      <SectionChips active={active} />

      <main>
        {/* The hero, exactly as approved. Desktop: it folds into the bar
            and the sections start rising during the fold (pulled up by
            MORPH_LENGTH), so the page never shows an empty screen. */}
        {wide ? (
          <HeroMorph morph={morph} stageRef={stageRef} navRefs={navRefs} />
        ) : (
          <div id="top" className="relative z-10 h-[calc(100svh-4rem)] min-h-[560px] bg-white">
            <Hero morph={0} titleRef={titleRef} wordRefs={wordRefs} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-16 h-16 bg-gradient-to-b from-white to-transparent" />
          </div>
        )}
        <div style={wide ? { marginTop: `${-MORPH_LENGTH * 100}vh` } : undefined}>

        <Section
          id="que-necesitas"
          aliases={['relajate']}
          title="¿Qué necesitas resolver?"
          lead="Toca lo que te interesa y vas directo. Todo viene en una sola cuenta."
        >
          <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-3 lg:grid-cols-3">
            {NEEDS.map((n) => (
              <li key={n.title}>
                <a href={n.href} className="flex h-full flex-col items-start gap-2 rounded-2xl border border-white/15 bg-white/[0.07] p-3.5 transition-colors hover:border-[var(--mint)] hover:bg-white/[0.12] sm:flex-row sm:items-center sm:gap-4 sm:p-4">
                  <img src={REG(n.art)} alt="" width="72" height="72" loading="lazy" className="h-12 w-12 shrink-0 sm:h-[72px] sm:w-[72px]" />
                  <span>
                    <strong className="block text-base leading-tight sm:text-lg">{n.title}</strong>
                    <span className="mt-1 hidden text-base leading-snug text-white/75 sm:block">{n.body}</span>
                  </span>
                  <span aria-hidden="true" className="ml-auto hidden text-xl text-[var(--mint)] sm:block">→</span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2 text-base">
            {[`Desde ${money(from?.price ?? 249)} al mes`, 'Usuarios ilimitados', 'Factura FEL incluida', 'Sin comisión por venta'].map((x) => (
              <li key={x} className="rounded-full bg-[var(--mint)] px-4 py-1.5 font-semibold text-[var(--night)]">{x}</li>
            ))}
          </ul>
        </Section>

        <Section
          id="redes"
          light
          aliases={['en-vivo', 'pedidos']}
          title={LANDING_FACEBOOK ? 'Vende por redes sin perder un pedido.' : 'Vende por redes, con tu inventario al día.'}
          lead="Lo que vendes en un live, en una publicación o por WhatsApp se descuenta en todos lados. Tus compradores ven tu nombre y tu número, nunca los de AndRho."
        >
          <p className="mt-5 text-base font-semibold text-[var(--color-ink-soft)] md:hidden">Desliza para ver los tres →</p>
          <ul className={`mt-3 md:mt-8 md:grid-cols-3 md:gap-4 ${SWIPE}`}>
            {CHANNELS.map((c) => (
              <li key={c.name} className={`flex flex-col rounded-2xl bg-white p-5 shadow-sm ${SWIPE_ITEM}`}>
                <img src={c.art} alt="" width="320" height="220" loading="lazy" className="mx-auto h-24 w-auto md:h-32" />
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight">{c.name}</h3>
                <ol className="mt-3 space-y-2 text-base leading-snug">
                  {c.steps.map((s, i) => (
                    <li key={s} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-sm font-bold text-white">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="/vende-en-vivo/" className="btn-solid sm:w-auto">Ver cómo funciona un live</a>
            <a href="#precios" className="btn-outline sm:w-auto">Ver precios</a>
          </div>
        </Section>

        <Section
          id="incluye"
          aliases={['adapta', 'todo-en-una-cuenta']}
          title="Todo lo que trae tu cuenta."
          lead="Todo el software viene en todos los planes. ¿Ya usas Odoo u otro sistema? Lo conectamos: no tienes que empezar de cero."
        >
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2 md:mt-8 md:gap-3 lg:grid-cols-3">
            {INCLUDES.map((g) => (
              <details key={`${g.title}-${wide}`} open={wide} className="group rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-4 md:py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 md:pointer-events-none [&::-webkit-details-marker]:hidden">
                  <h3 className="text-xl font-extrabold text-[var(--mint)]">{g.title}</h3>
                  <span aria-hidden="true" className="text-base font-semibold text-white/70 md:hidden">
                    {g.items.length} <span className="inline-block transition-transform group-open:rotate-180">▾</span>
                  </span>
                </summary>
                <ul className="mt-3 space-y-1.5 text-base leading-snug text-white/85">
                  {g.items.map((x) => (
                    <li key={x} className="flex gap-2">
                      <span aria-hidden="true" className="text-[var(--mint)]">✓</span>
                      <span>{x}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          <p className="mt-5 text-base text-white/70">
            También conseguimos tu equipo: puntos de venta, lectores, impresoras y sensores.
          </p>
        </Section>

        <section id="precios" aria-labelledby="precios-title" className="glass-scope relative z-10 scroll-mt-32 py-6 text-white md:scroll-mt-24 lg:py-10">
          <div className="reveal mx-auto max-w-[83rem] border-y border-white/10 bg-white/[0.04] backdrop-blur-xl lg:rounded-3xl lg:border">
            <Precios />
          </div>
        </section>

        <Section
          id="como-funciona"
          light
          aliases={['ia-con-criterio', 'creators']}
          title="Cómo funciona."
          lead="Los modelos revisan tu negocio todo el tiempo, la IA te lo explica y tú decides. Nada se publica ni se envía sin tu aprobación."
        >
          <ol className={`mt-6 md:mt-8 md:grid-cols-3 md:gap-3 lg:grid-cols-5 ${SWIPE}`}>
            {FLOW.map((f, i) => (
              <li key={f.title} className={`w-[70%] shrink-0 snap-start rounded-2xl bg-white p-4 shadow-sm md:w-auto`}>
                <span className="text-sm font-bold text-[var(--window-teal)]">Paso {i + 1} · {f.who}</span>
                <h3 className="mt-1 text-xl font-extrabold">{f.title}</h3>
                <p className="mt-1 text-base leading-snug text-[var(--color-ink-soft)]">{f.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <h3 className="text-2xl font-extrabold tracking-tight">Personas reales, a tiempo</h3>
              <p className="mt-1 text-base text-[var(--color-ink-soft)]">
                Los Creators son diseñadores y programadores que hacen tus fotos, tu sitio y tus piezas cuando apruebas una sugerencia.
              </p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                {CREATOR_TERMS.map((c) => (
                  <div key={c.term}>
                    <dt className="text-base font-bold">{c.term}</dt>
                    <dd className="text-base leading-snug text-[var(--color-ink-soft)]">{c.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl bg-[var(--color-ink)] p-5 text-white">
              <h3 className="text-2xl font-extrabold tracking-tight">Empieza en tres pasos</h3>
              <ol className="mt-3 space-y-3">
                {START.map(([t, b], i) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--mint)] font-bold text-[var(--night)]">{i + 1}</span>
                    <span>
                      <strong className="block text-lg">{t}</strong>
                      <span className="text-base text-white/75">{b}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <a href="/signup.html" className="mt-5 flex h-12 items-center justify-center rounded-xl bg-white text-lg font-bold text-[var(--night)] hover:bg-[var(--mint-light)]">
                Continuar
              </a>
            </div>
          </div>
        </Section>

        <Section
          id="nave"
          title="Que no te deje la nave."
          lead="Cuéntanos qué vendes y sube a bordo. ¿Dudas antes de empezar? Escríbenos y te respondemos en el día."
        >
          <div className="mt-6 grid items-center gap-6 md:grid-cols-[1fr_1.1fr]">
            <div className="flex flex-col gap-3">
              <a href="/signup.html" className="flex h-14 items-center justify-center rounded-xl bg-white text-lg font-bold text-[var(--night)] hover:bg-[var(--mint-light)]">
                Continuar
              </a>
              <a href={SITE.whatsapp} target="_blank" rel="noreferrer" className="flex h-14 items-center justify-center rounded-xl border border-white/50 text-lg font-bold hover:bg-white/10">
                Escríbenos por WhatsApp
              </a>
              <a href="#preguntas" className="text-center text-base font-semibold text-[var(--mint)] hover:underline">
                Ver preguntas frecuentes
              </a>
            </div>
            <img src={redes.nave} alt="Un platillo sube con su rayo cajas de pedidos mientras un T-rex lo graba con su teléfono" width="480" height="400" loading="lazy" className="mx-auto w-full max-w-md" />
          </div>
        </Section>

        </div>

        {/* From the night sky into the black of the last sections. */}
        <div aria-hidden="true" className="relative z-10 h-32 bg-gradient-to-b from-transparent to-black lg:h-48" />
        <Progreso />
        <Articulos />
        <Juego />
      </main>
      <Footer />
    </div>
  )
}
