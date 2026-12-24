// Navigation map of the home page (Home.jsx) and the sky's palette.
// Navbar entries, in order: the home's sections (Home.jsx), named for
// customers. `wide` ones only show from the lg breakpoint (the md bar has
// no room for all of them; phones use MobileHeader's menu).
export const NAV_LINKS = [
  { id: 'que-necesitas', label: 'Qué hace' },
  { id: 'redes', label: 'Vende por redes' },
  { id: 'incluye', label: 'Qué incluye' },
  { id: 'precios', label: 'Precios' },
  { id: 'como-funciona', label: 'Cómo funciona', wide: true },
  { id: 'preguntas', label: 'Preguntas', wide: true },
]

// Background palette: the hero starts as an inverted, black-on-white night
// sky and ends as the dark-blue space wallpaper the windows sit on.
export const SKY = {
  light: { bg: '#ffffff', star: '#0b1020' },
  dark: { bg: '#0a1330', star: '#ffffff' },
}
