import { createRef, useState } from 'react'
import MobileHeader from './components/landing/MobileHeader.jsx'
import PixelStarfield from './components/ui/PixelStarfield.jsx'
import Hero from './components/sections/Hero.jsx'
import { FacebookLive, TikTokLive } from './components/sections/VentaEnVivo.jsx'
import PedidosWhatsApp from './components/sections/PedidosWhatsApp.jsx'
import { EXTRAS } from './components/sections/TodoEnUnaCuenta.jsx'
import Juego from './components/sections/Juego.jsx'
import Progreso from './components/sections/Progreso.jsx'
import Articulos from './components/sections/Articulos.jsx'
import Footer from './components/sections/Footer.jsx'
import { CREATOR_TERMS, FLOW, SERVICES, STEPS_REDES } from './lib/seo.js'
import { GENERAL } from './lib/campanas.js'
import { HIGHLIGHT, money, usePricing } from './lib/pricing.js'
import { brand, redes } from './lib/assets.js'

// The social-selling landing on a phone (App.jsx picks it under 768px):
// no pinned stage, no windows, no flying words. One plain column, big
// type (never under 15px), and a one-line bar that never covers anything.
// Same content and anchors as the desktop; the hero is the same.
const H2 = 'mt-3 text-[2.4rem] font-extrabold leading-[1] tracking-[-0.04em]'
const EYEBROW = 'font-mono text-sm uppercase tracking-[0.18em]'
const BODY = 'mt-4 text-lg leading-snug'

function Section({ id, dark = true, children, className = '' }) {
  return (
    <section id={id} aria-labelledby={`${id}-m`} className={`scroll-mt-16 px-5 py-14 ${dark ? 'text-white' : 'bg-[var(--window-bg)] text-[var(--color-ink)]'} ${className}`}>
      {children}
    </section>
  )
}

const btn = 'flex h-14 w-full items-center justify-center rounded-xl text-lg font-bold'

export default function MobileLanding() {
  const [wordRefs] = useState(() => ({ relajate: createRef(), precios: createRef(), adapta: createRef() }))
  const { plans } = usePricing()
  const social = plans.find((p) => p.capabilities?.live_sale) ?? plans[1]
  return (
    <div className="antialiased">
      <div id="top" />
      <MobileHeader />
      <PixelStarfield mix={1} />
      <main className="relative z-10">
        <div className="h-[calc(100svh-4rem)] bg-white">
          <Hero morph={0} titleRef={createRef()} wordRefs={wordRefs} />
        </div>

        <Section id="relajate">
          <p className={`${EYEBROW} text-white/70`}>Relájate: todo en un solo lugar</p>
          <h2 id="relajate-m" className={H2}>Tu negocio, <span className="text-[var(--mint)]">en todas partes.</span></h2>
          <p className={`${BODY} text-white/80`}>Comida, ropa, postres o lo que vendas: AndRho te ayuda a vender donde están tus clientes.</p>
          <ul className="mt-7 space-y-3">
            {[['Sitio web', 'Tu tienda en línea, lista para Google.'], ['Página de Facebook', 'Publicaciones, lives y catálogo.'], ['Instagram', 'Tus fotos y carruseles, publicados a tiempo.'],
              ['TikTok', 'Tus videos llevan a un pedido.'], ['WhatsApp', 'Pedidos con opciones, en tu número.']].map(([name, body]) => (
              <li key={name} className="rounded-2xl bg-white/10 px-5 py-4">
                <strong className="block text-xl">{name}</strong>
                <span className="text-base text-white/75">{body}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-lg text-white/80">Conectado a tu inventario: lo que vendes en un lado se descuenta en todos.</p>
        </Section>

        <section id="en-vivo" aria-labelledby="en-vivo-m" className="scroll-mt-16">
          <FacebookLive ex={GENERAL} titleId="en-vivo-m" />
          <TikTokLive ex={GENERAL} />
        </section>

        <section id="pedidos" aria-labelledby="pedidos-m" className="scroll-mt-16">
          <PedidosWhatsApp ex={GENERAL} titleId="pedidos-m" />
        </section>

        <Section id="como-funciona">
          <p className={`${EYEBROW} text-white/70`}>Cómo funciona</p>
          <h2 id="como-funciona-m" className={H2}>Tú vendes. <span className="text-[var(--mint)]">Nosotros</span> hacemos lo demás.</h2>
          <ol className="mt-7 space-y-4">
            {STEPS_REDES.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-white/10 p-5">
                {s.art && <img src={redes[s.art]} alt="" width="320" height="220" className="mx-auto mb-3 h-36 w-auto" />}
                <span className="font-mono text-base font-bold text-[var(--mint)]">0{i + 1}</span>
                <h3 className="mt-1 text-2xl font-extrabold">{s.title}</h3>
                <p className="mt-2 text-lg leading-snug text-white/80">{s.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="precios" dark={false}>
          <p className={`${EYEBROW} text-[var(--color-ink-soft)]`}>Precios claros, en quetzales</p>
          <h2 id="precios-m" className={H2}>Vende por redes desde <span className="text-[var(--window-teal)]">{money(social.price)}</span> al mes.</h2>
          <p className={`${BODY} text-[var(--color-ink-soft)]`}>Facebook, Instagram y venta en vivo desde {social.name}, sin comisión por venta.</p>
          <ul className="mt-7 space-y-3">
            {plans.map((p) => (
              <li key={p.id} className={`rounded-2xl bg-white p-5 ${p.id === HIGHLIGHT ? 'ring-2 ring-[var(--window-teal)]' : ''}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-2xl font-extrabold">{p.name}</h3>
                  <p className="text-2xl font-extrabold">{money(p.price)}<span className="text-base font-semibold text-[var(--color-ink-soft)]"> /mes</span></p>
                </div>
                <p className="mt-1 text-base text-[var(--color-ink-soft)]">{p.tagline}</p>
                <details className="mt-3">
                  <summary className="cursor-pointer text-base font-bold text-[var(--window-teal)]">Ver lo que incluye</summary>
                  <ul className="mt-2 space-y-1.5 text-base">
                    {p.includes.map((x) => <li key={x}>✓ {x}</li>)}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
          <a href="/signup.html" className={`${btn} mt-6 bg-[var(--color-ink)] text-white`}>Descubre cuál te conviene</a>
        </Section>

        <Section id="ia-con-criterio">
          <p className={`${EYEBROW} text-[var(--mint)]`}>Inteligencia artificial, con criterio</p>
          <h2 id="ia-con-criterio-m" className={H2}>La IA no publica <span className="text-[var(--mint)]">por su cuenta.</span></h2>
          <ol className="mt-7 space-y-3">
            {FLOW.map((f, i) => (
              <li key={f.title} className="flex gap-4 rounded-2xl bg-white/10 p-4">
                <span className="font-mono text-base font-bold text-[var(--mint)]">0{i + 1}</span>
                <span><strong className="block text-xl">{f.title} <span className="text-sm font-semibold text-white/60">· {f.who}</span></strong><span className="text-base text-white/80">{f.body}</span></span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="adapta" dark={false}>
          <img src={redes.adapta} alt="Un astronauta hace malabares con un cuaderno, mensajes, una blusa y cajas de envío" width="420" height="400" className="mx-auto w-4/5" />
          <h2 id="adapta-m" className={`${H2} mt-6`}>Se adapta a cómo vendes.</h2>
          <p className={`${BODY} text-[var(--color-ink-soft)]`}>El cuaderno dice una cosa, los mensajes otra y el inventario otra. AndRho los une.</p>
          <ul className="mt-7 space-y-3">
            {SERVICES.map((s) => (
              <li key={s.id} className="rounded-2xl bg-white p-5">
                <strong className="block text-xl">{s.title}</strong>
                <span className="text-base text-[var(--color-ink-soft)]">{s.body}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-lg font-semibold">Y además:</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {EXTRAS.map((x) => <li key={x} className="rounded-full border border-[var(--window-line)] bg-white px-3 py-1.5 text-base">{x}</li>)}
          </ul>
        </Section>

        <Section id="creators">
          <p className={`${EYEBROW} text-white/70`}>Creators</p>
          <h2 id="creators-m" className={H2}>Personas reales, <span className="text-[var(--mint)]">a tiempo.</span></h2>
          <p className={`${BODY} text-white/80`}>Diseñadores y programadores que hacen tus fotos, tu sitio y tus piezas cuando apruebas una sugerencia.</p>
          <dl className="mt-6 space-y-3">
            {CREATOR_TERMS.map((c) => (
              <div key={c.term} className="rounded-2xl bg-white/10 p-4"><dt className="text-xl font-bold">{c.term}</dt><dd className="text-base text-white/80">{c.body}</dd></div>
            ))}
          </dl>
        </Section>

        <Section id="nave">
          <p className={`${EYEBROW} text-white/70`}>Beta abierta</p>
          <h2 id="nave-m" className={H2}>Que no te deje <span className="text-[var(--mint)]">la nave.</span></h2>
          <p className={`${BODY} text-white/80`}>Tu próximo live puede terminar con los pedidos listos. Cuéntanos qué vendes y sube a bordo: es gratis mientras dure la beta.</p>
          <img src={redes.nave} alt="Un platillo sube con su rayo cajas de pedidos mientras un T-rex lo graba con su teléfono" width="480" height="400" className="mx-auto mt-6 w-full" />
          <a href="/signup.html" className={`${btn} mt-6 bg-white text-[var(--color-ink)]`}>Continuar</a>
          <a href="#juego" className={`${btn} mt-3 border border-white/40`}>Jugar mientras despegamos</a>
        </Section>

        <Juego />
        <Progreso />
        <Articulos />
      </main>
      <Footer />
    </div>
  )
}
