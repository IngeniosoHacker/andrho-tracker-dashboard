import TextType from '../ui/TextType.jsx'
import MagnetButton from '../ui/MagnetButton.jsx'
import ScrambleLogo from '../ui/ScrambleLogo.jsx'
import { seg } from '../../lib/motion.js'
import { LANDING_FACEBOOK } from '../../lib/seo.js'



export default function Hero({ morph: t, titleRef, wordRefs }) {
  const moving = t > 0.001
  const fade = seg(t, 0, 0.3)
  const rest = { opacity: 1 - fade, transform: `translateY(${-fade * 24}px)` }
  const word = (id, text) => (
    <strong ref={wordRefs[id]} className="font-semibold text-[var(--color-ink)]" style={{ visibility: moving ? 'hidden' : 'visible' }}>
      {text}
    </strong>
  )

  return (
    <div
      inert={t > 0.35}
      className="relative flex h-full items-center justify-center overflow-hidden px-6 pt-10 lg:px-10"
      style={{ visibility: t >= 1 ? 'hidden' : 'visible' }}
    >
      <div className="mx-auto max-w-4xl text-center">
        {/* Honest about where we are: an open beta, still being built. */}
        <a
          href="#progreso"
          style={rest}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-1.5 text-sm font-semibold text-[var(--color-ink-soft)] transition-colors hover:border-[var(--color-ink-soft)]"
        >
          <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[var(--mint)]" />
          Beta abierta · mira el avance en vivo
        </a>
        <h1 className="font-display text-6xl font-bold leading-none tracking-tight text-[var(--color-ink)] sm:text-8xl lg:text-9xl">
          {/* The scramble is decorative; crawlers and screen readers get the
              real name + what it is. */}
          <span ref={titleRef} aria-hidden="true" className="inline-block whitespace-nowrap" style={{ visibility: moving ? 'hidden' : 'visible' }}>
            <ScrambleLogo paused={moving} />
          </span>
          <span className="sr-only">
            {LANDING_FACEBOOK
              ? 'AndRho: administra tu negocio en Facebook e Instagram desde un solo lugar'
              : 'AndRho: análisis de datos con inteligencia artificial para negocios de todo tipo y tamaño'}
          </span>
        </h1>

        <p style={rest} className="mt-10 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {LANDING_FACEBOOK ? 'Administra tu negocio en Facebook desde un solo lugar' : 'Conecta y entiende tu negocio'}
        </p>

        {/* Opacity only (no translate): the bold words' in-flow position is
            the measured start point of their flight into the navbar. */}
        <p style={{ opacity: rest.opacity }} className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-[var(--color-ink-soft)]">
          {LANDING_FACEBOOK
            ? 'Tu inventario, tus precios y tus clientes viven en tu ERP; tu página, Instagram, tu catálogo y tus lives son el canal. AndRho te dice qué publicar y cuándo, tú lo apruebas y AndRho lo hace.'
            : 'AndRho es el centro de control que unifica tu ERP, tu marketing y tu equipo, lo analiza con modelos estadísticos y, con inteligencia artificial, te lo traduce en decisiones — no en más pestañas.'}{' '}
          Así que {word('relajate', 'relájate')}: con {word('precios', 'precios')} claros,
          la plataforma se {word('adapta', 'adapta')} a tu operación.
        </p>

        <div style={rest} className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagnetButton as="a" href="/signup.html">
            Continuar →
          </MagnetButton>
          <MagnetButton as="a" href="#relajate" variant="secondary">
            Saber más ↓
          </MagnetButton>
        </div>
      </div>
    </div>
  )
}
