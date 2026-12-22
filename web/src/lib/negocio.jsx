import { useSyncExternalStore } from 'react'

// Example stores are made up, from AndRho's space and geek world: never a
// real business's name.
// The kind of business the social-selling landing shows its examples for
// (VITE_LANDING=facebook). Picked in the "¿Qué vendes?" chips, or fixed
// by link: andrho.com/?negocio=postres, to send each client their version.
export const NEGOCIOS = {
  postres: {
    label: 'Postres', store: 'Pasteles Galácticos', handle: '@pasteles.galacticos',
    live: { title: 'pastel 3 leches', comments: [['nova_23', 'pastel 3 leches 2'], ['pixel.gt', 'yo el 2!!'], ['astro_luna', '¿hacen sin azúcar?']] },
    video: 'Pasteles personalizados 🎂',
    sale: 'Pasteles por encargo',
    order: { item: 'Pastel', question: '¿De cuántas porciones?', options: [['8 porciones', 'Q120'], ['16 porciones', 'Q210']], pick: '16 porciones', extra: 'Sabor: chocolate · Mensaje: “Feliz cumple”', total: 'Q225' },
  },
  ropa: {
    label: 'Ropa', store: 'Órbita Store', handle: '@orbita.store',
    live: { title: 'blusa roja 2', comments: [['nova_23', 'blusa roja 2'], ['pixel.gt', 'la 2!!'], ['astro_luna', '¿hay en talla M?']] },
    video: 'Llegaron blusas nuevas ✨',
    sale: 'Colección de diciembre',
    order: { item: 'Blusa floreada', question: '¿Qué talla?', options: [['S', 'Q85'], ['M', 'Q85'], ['L', 'Q85']], pick: 'M', extra: 'Color: rojo', total: 'Q110' },
  },
  hamburguesas: {
    label: 'Hamburguesas', store: 'Burger Orbital', handle: '@burger.orbital',
    live: { title: 'combo doble', comments: [['nova_23', 'combo doble'], ['pixel.gt', 'combo doble x2'], ['astro_luna', '¿hasta qué hora abren?']] },
    video: 'Arma tu burger 🍔',
    sale: 'Menú de la casa',
    order: { item: 'Hamburguesa doble', question: '¿Qué término?', options: [['Medio', 'Q55'], ['Bien cocida', 'Q55']], pick: 'Medio', extra: 'Extras: queso, tocino', total: 'Q83.50' },
  },
  otro: {
    label: 'Otro negocio', store: 'Tu negocio', handle: '@tu.negocio',
    live: { title: 'producto 1', comments: [['nova_23', 'producto 1'], ['pixel.gt', 'el 1!!'], ['astro_luna', '¿tienen envío?']] },
    video: 'Lo nuevo de la semana',
    sale: 'Tu catálogo',
    order: { item: 'Tu producto', question: '¿Cuál prefieres?', options: [['Opción A', 'Q100'], ['Opción B', 'Q120']], pick: 'Opción A', extra: 'Extras: envoltura de regalo', total: 'Q130' },
  },
}

const KEY = 'andrho_negocio'
const fromURL = () => {
  try { return new URLSearchParams(window.location.search).get('negocio') } catch { return null }
}
let current = (() => {
  if (typeof window === 'undefined') return 'ropa'
  const k = fromURL() || localStorage.getItem(KEY)
  return NEGOCIOS[k] ? k : 'ropa'
})()
const listeners = new Set()

export function setNegocio(k) {
  if (!NEGOCIOS[k] || k === current) return
  current = k
  try {
    localStorage.setItem(KEY, k)
    const u = new URL(window.location.href)
    u.searchParams.set('negocio', k)
    window.history.replaceState(window.history.state, '', u)
  } catch { /* private mode: it just isn't remembered */ }
  listeners.forEach((l) => l())
}

// [key, data] of the business being shown.
export function useNegocio() {
  const k = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => current, () => 'ropa')
  return [k, NEGOCIOS[k]]
}

export function NegocioPicker({ className = '', dark = false }) {
  const [k] = useNegocio()
  return (
    <div role="radiogroup" aria-label="¿Qué vendes?" className={`flex flex-wrap gap-2 ${className}`}>
      {Object.entries(NEGOCIOS).map(([key, n]) => (
        <button key={key} type="button" role="radio" aria-checked={k === key} onClick={() => setNegocio(key)}
          className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${k === key
            ? 'border-[var(--mint)] bg-[var(--mint)] text-[var(--night)]'
            : dark ? 'border-white/25 text-white/80 hover:border-white/60' : 'border-[var(--window-line)] bg-white/60 hover:border-[var(--color-ink-soft)]'}`}>
          {n.label}
        </button>
      ))}
    </div>
  )
}
