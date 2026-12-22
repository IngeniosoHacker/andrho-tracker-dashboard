import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { recordVisit } from './lib/visitor.js'
import SiteHeader from './components/landing/SiteHeader.jsx'
import MobileHeader from './components/landing/MobileHeader.jsx'
import PixelStarfield from './components/ui/PixelStarfield.jsx'
import Footer from './components/sections/Footer.jsx'
import { LiveFold } from './components/sections/VentaEnVivo.jsx'
import PedidosWhatsApp from './components/sections/PedidosWhatsApp.jsx'
import { findCampaign } from './lib/campanas.js'
import { easeInOutCubic, seg } from './lib/motion.js'
import { money, usePricing } from './lib/pricing.js'
import { redes } from './lib/assets.js'

// /redes/<slug>/: the landing of one kind of ad (lib/campanas.js), picked by
// #root's data-slug. Only its ads link here: one message, one goal (sign up).

const CARD = 'mx-auto max-w-5xl overflow-hidden rounded-3xl border border-white/15 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.75)]'

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-[var(--window-teal)]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  )
}

// The lives, pinned while Facebook folds into TikTok with the scroll.
function Lives({ ex }) {
  const ref = useRef(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const travel = Math.max(1, r.height - window.innerHeight)
      setP(easeInOutCubic(seg(-r.top / travel, 0.2, 0.8)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return (
    <section ref={ref} aria-labelledby="campana-vivo" className="relative h-[230vh]">
      <div className="sticky top-[72px] md:top-[100px]">
        <div className={CARD}>
          <LiveFold p={p} ex={ex} titleId="campana-vivo" />
        </div>
      </div>
    </section>
  )
}

function Page({ c }) {
  const { plans } = usePricing()
  const plan = plans.find((p) => p.capabilities?.live_sale) ?? plans[1]
  const signup = `/signup.html?origen=${c.slug}`
  return (
    <div className="min-h-screen">
      <PixelStarfield mix={1} />
      <MobileHeader base="/" className="md:hidden" />
      <div className="hidden md:block"><SiteHeader base="/" /></div>
      <main className="relative z-10 space-y-8 px-3 pb-20 pt-4 sm:px-6 md:pt-[100px]">
        <header className={`${CARD} grid items-center gap-6 bg-[var(--window-bg)] p-6 text-[var(--color-ink)] sm:p-10 md:grid-cols-[1.3fr_1fr] lg:p-14`}>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-ink-soft)]">{c.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1] tracking-[-0.04em] sm:text-5xl lg:text-6xl">{c.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-[var(--color-ink-soft)]">{c.sub}</p>
            <a href={signup} className="mt-7 inline-flex h-12 items-center rounded-[0.6rem] bg-[var(--color-ink)] px-6 font-bold text-white hover:opacity-90">
              Empieza gratis en la beta
            </a>
          </div>
          <img src={c.lives ? redes.enVivo : redes.publica} alt="" width="320" height="220" draggable="false" className="mx-auto max-h-60 w-auto md:max-h-none md:w-full" />
        </header>

        {c.lives && <Lives ex={c.example} />}

        <section className={CARD}>
          <PedidosWhatsApp ex={c.example} titleId="campana-pedidos" />
        </section>

        <section className={`${CARD} bg-[var(--window-bg)] px-6 py-10 text-[var(--color-ink)] sm:px-10 lg:px-14`}>
          <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight">Todo lo que incluye para {c.name}</h2>
              {plan && (
                <p className="mt-4 text-[var(--color-ink-soft)]">
                  Desde el plan {plan.name}: <strong className="text-2xl text-[var(--color-ink)]">{money(plan.price)}</strong> al mes, sin comisión por venta.
                </p>
              )}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {c.includes.map((x) => (
                <li key={x} className="flex gap-2 font-medium"><Check />{x}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${CARD} bg-[var(--window-bg)] px-6 py-10 text-[var(--color-ink)] sm:px-10 lg:px-14`}>
          <h2 className="font-display text-2xl font-bold tracking-tight">Preguntas frecuentes</h2>
          <div className="mt-5 divide-y divide-[var(--window-line)]">
            {c.faq.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold [&::-webkit-details-marker]:hidden">
                  <h3>{q}</h3>
                  <span aria-hidden="true" className="font-mono text-[var(--window-teal)] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 leading-relaxed text-[var(--color-ink-soft)]">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 rounded-2xl bg-[var(--color-ink)] p-6 text-white sm:p-8">
            <p className="font-display text-2xl font-bold">Cuéntanos qué vendes y preparamos tu cuenta.</p>
            <p className="mt-2 text-white/70">Toma dos minutos. Es gratis mientras dure la beta.</p>
            <a href={signup} className="mt-5 inline-flex h-12 items-center justify-center rounded-[0.6rem] bg-white px-6 font-bold text-black hover:bg-white/85">
              Empieza gratis
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}

const c = findCampaign(document.getElementById('root').dataset.slug)
recordVisit()
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page c={c} />
  </StrictMode>,
)
