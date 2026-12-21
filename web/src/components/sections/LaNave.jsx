import BoardingIllustration from '../ui/BoardingIllustration.jsx'
import { redes } from '../../lib/assets.js'
import { LANDING_FACEBOOK } from '../../lib/seo.js'

// Window view, the "la nave" group — the call to continue (signup). Not in sections.pdf: built in the same
// language as the two windows before it (big heading, short copy, black
// primary + outlined secondary, flat mint illustration).
export default function LaNave() {
  return (
    <div className="grid items-center gap-6 p-6 sm:p-10 md:grid-cols-[1.05fr_1fr] md:gap-12 md:p-14 lg:p-16">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--color-ink-soft)]">
          Beta abierta · compuertas abiertas
        </p>
        <h2 id="nave-title" className="mt-4 text-5xl font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-8xl">
          Que no te deje <span className="text-[var(--window-teal)]">la nave</span>
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-snug sm:text-xl lg:text-2xl">
          {LANDING_FACEBOOK
            ? 'Tu próximo live puede terminar con los pedidos listos. Cuéntanos qué vendes y sube a bordo: es gratis mientras dure la beta.'
            : 'Estamos por despegar. Cuéntanos de tu negocio, elige tu paquete y sube a bordo: es gratis mientras dure la beta.'}
        </p>
        <div className="mt-8 flex max-w-sm flex-col gap-3 sm:mt-10">
          <a href="/signup.html" className="btn-solid">
            Continuar
          </a>
          <a href="#juego" className="btn-outline">
            Jugar mientras despegamos
          </a>
        </div>
      </div>
      {LANDING_FACEBOOK ? (
        <img
          src={redes.nave}
          alt="Un platillo sube con su rayo cajas de pedidos mientras un T-rex lo graba con su teléfono"
          width="480"
          height="400"
          draggable="false"
          className="mx-auto max-h-[28svh] w-auto md:max-h-[64svh] md:w-full md:max-w-full md:object-contain"
        />
      ) : (
        <BoardingIllustration className="mx-auto max-h-[24svh] w-auto md:max-h-[64svh] md:w-full md:max-w-full md:object-contain" />
      )}
    </div>
  )
}
