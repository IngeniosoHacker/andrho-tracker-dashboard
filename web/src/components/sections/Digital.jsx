import { NegocioPicker, useNegocio } from '../../lib/negocio.jsx'

// First window of the social-selling landing (it takes "relájate"'s place
// and anchor): every place the business sells, one line each, and the
// "¿Qué vendes?" chips that change the examples of the whole page.
const I = (d) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
)
const PLACES = [
  { name: 'Sitio web', body: 'Tu tienda en línea, lista para Google.', color: '#3b82f6', icon: I(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18" /></>) },
  { name: 'Página de Facebook', body: 'Publicaciones, lives y catálogo.', color: '#0866ff', icon: I(<><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M13.5 20v-6.5H16M13.5 13.5V11a2 2 0 0 1 2-2H16M11 13.5h5" /></>) },
  { name: 'Instagram', body: 'Tus fotos y carruseles, publicados a tiempo.', color: '#8b5cf6', icon: I(<><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><circle cx="16.8" cy="7.2" r="0.6" fill="currentColor" /></>) },
  { name: 'TikTok', body: 'Tus videos llevan a un pedido.', color: '#0b1020', icon: I(<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.4 2.6 2.2 4.2 5 4.5" />) },
  { name: 'WhatsApp', body: 'Pedidos con opciones, en tu número.', color: '#00a884', icon: I(<><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.5 18.5z" /><path d="M9 9.5c.3 2 1.5 3.6 3.6 4.6" /></>) },
]

export default function Digital() {
  const [, biz] = useNegocio()
  return (
    <div className="p-6 sm:p-10 md:p-12 lg:p-14">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--color-ink-soft)]">Relájate: todo en un solo lugar</p>
      <h2 id="relajate-title" className="mt-3 max-w-4xl text-4xl font-extrabold leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
        {biz.store === 'Tu negocio' ? 'Tu negocio' : biz.store}, <span className="text-[var(--window-teal)]">en todas partes.</span>
      </h2>
      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-base text-[var(--color-ink-soft)] sm:text-lg">¿Qué vendes?</p>
        <NegocioPicker dark />
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mt-10 lg:grid-cols-5">
        {PLACES.map((p) => (
          <li key={p.name} className="flex items-center gap-3 rounded-2xl bg-white/70 p-3 last:col-span-2 sm:p-4 lg:block lg:p-5 lg:last:col-span-1">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: p.color }}>{p.icon}</span>
            <span className="lg:mt-4 lg:block">
              <strong className="block text-base leading-tight tracking-tight sm:text-lg">{p.name}</strong>
              <span className="hidden text-sm leading-snug text-[var(--color-ink-soft)] sm:inline">{p.body}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 max-w-2xl text-sm sm:mt-6 sm:text-base leading-snug text-[var(--color-ink-soft)] lg:text-lg">
        Conectado a tu inventario: lo que vendes en un lado se descuenta en todos.
      </p>
    </div>
  )
}
