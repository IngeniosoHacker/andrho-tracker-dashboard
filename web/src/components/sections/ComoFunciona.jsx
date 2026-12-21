import { redes } from '../../lib/assets.js'
import { LANDING_FACEBOOK, STEPS_REDES } from '../../lib/seo.js'

// Window view (group "relájate") — the target of Relájate's "Cómo funciona"
// button.
const STEPS_GENERAL = [
  {
    title: 'Unifica',
    body: 'Juntamos los datos de tu ERP y de tu marketing — ventas, inventario, sitio web, campañas — en un solo lugar.',
  },
  {
    title: 'Analiza',
    body: 'Modelos estadísticos y matemáticos revisan tus datos de forma constante para encontrar tendencias, patrones y alertas.',
  },
  {
    title: 'Entiende',
    body: 'La inteligencia artificial traduce esos resultados a lenguaje claro: qué se vende, qué falta y qué conviene hacer.',
  },
]

const STEPS = LANDING_FACEBOOK ? STEPS_REDES : STEPS_GENERAL

export default function ComoFunciona() {
  return (
    <div className="p-6 sm:p-10 md:p-12 lg:p-14">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--color-ink-soft)]">Cómo funciona AndRho</p>
      <h2
        id="como-funciona-title"
        className="mt-4 max-w-4xl text-5xl font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-7xl"
      >
        Tú vendes. <span className="text-[var(--window-teal)]">Nosotros</span> hacemos lo demás.
      </h2>

      <ol className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-3 md:gap-6">
        {STEPS.map((step, i) => (
          <li key={step.title} className={`relative rounded-2xl bg-white/70 p-6 ${step.art ? 'lg:px-8' : 'lg:p-8'}`}>
            {step.art && (
              <img src={redes[step.art]} alt="" width="320" height="220" draggable="false" className="mx-auto mb-3 h-32 w-auto md:h-[min(8.5rem,15svh)]" />
            )}
            <span className={`font-mono text-sm font-bold text-[var(--window-teal)] ${step.art ? 'absolute top-5 left-6 lg:left-8' : ''}`}>0{i + 1}</span>
            <h3 className="mt-3 text-2xl font-extrabold tracking-tight lg:text-3xl">{step.title}</h3>
            <p className="mt-2 leading-snug text-[var(--color-ink-soft)] lg:text-lg">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex max-w-2xl flex-col gap-3 sm:mt-10 sm:flex-row">
        <a href="/signup.html" className="btn-solid sm:flex-1">
          Continuar
        </a>
        <a href="#precios" className="btn-outline sm:flex-1">
          Ver precios
        </a>
      </div>
    </div>
  )
}
