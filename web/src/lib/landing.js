// Navigation map of the home page (Home.jsx) and the sky's palette.
// The hero folds itself into the navbar over the first MORPH_LENGTH
// viewport-heights of scroll (HeroMorph.jsx, desktop only).
export const MORPH_LENGTH = 0.6

// Navbar entries, in order: the home's sections (Home.jsx), named for
// customers. `hero` is the bold word of the hero copy that flies into the
// link during the morph (and turns into its label as it lands). `wide`
// ones only show from the lg breakpoint (the md bar has no room for all
// of them; phones use MobileHeader's menu).
export const NAV_LINKS = [
  { id: 'que-necesitas', label: 'Qué hace', hero: { id: 'relajate', word: 'relájate' } },
  { id: 'redes', label: 'Vende por redes' },
  { id: 'incluye', label: 'Qué incluye', hero: { id: 'adapta', word: 'adapta' } },
  { id: 'precios', label: 'Precios', hero: { id: 'precios', word: 'precios' } },
  { id: 'como-funciona', label: 'Cómo funciona', wide: true },
  { id: 'preguntas', label: 'Preguntas', wide: true },
]

// Background palette: the hero starts as an inverted, black-on-white night
// sky and ends as the dark-blue space wallpaper the windows sit on.
export const SKY = {
  light: { bg: '#ffffff', star: '#0b1020' },
  dark: { bg: '#0a1330', star: '#ffffff' },
}
