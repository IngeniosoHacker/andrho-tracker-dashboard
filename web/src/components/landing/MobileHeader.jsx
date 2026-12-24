import { useState } from 'react'
import Logo from '../ui/Logo.jsx'

// The phone's bar: one line (logo, Continuar, menu), solid, and the page
// starts below it, so it never covers a section. The menu opens the links.
const LINKS = [
  ['#que-necesitas', 'Qué hace AndRho'], ['#redes', 'Vende por redes'], ['#incluye', 'Qué incluye'],
  ['#precios', 'Precios'], ['#como-funciona', 'Cómo funciona'], ['#preguntas', 'Preguntas frecuentes'],
]

export default function MobileHeader({ base = '', className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <header className={`sticky top-0 z-50 ${className} border-b border-black/10 bg-white/95 text-[var(--color-ink)] backdrop-blur`}>
      <div className="flex h-16 items-center gap-2 px-4">
        <a href={`${base}#top`} aria-label="AndRho, inicio" className="mr-auto"><Logo /></a>
        <a href="/signup.html" className="rounded-full bg-[var(--color-ink)] px-4 py-2 text-base font-semibold text-white">Continuar</a>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          className="grid h-11 w-11 place-items-center rounded-full border border-black/15">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav aria-label="Principal" className="border-t border-black/10 px-4 pb-4">
          <ul className="divide-y divide-black/10">
            {LINKS.map(([href, label]) => (
              <li key={href}><a href={base + href} onClick={() => setOpen(false)} className="block py-3.5 text-lg font-semibold">{label}</a></li>
            ))}
            <li><a href="/login.html" className="block py-3.5 text-lg font-semibold">Iniciar sesión</a></li>
          </ul>
        </nav>
      )}
    </header>
  )
}
