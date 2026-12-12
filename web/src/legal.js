// The legal pages (privacidad, términos, eliminación de datos): static HTML
// that crawlers (Meta's included) read without JavaScript; this only adds the
// styles and, on /eliminar-datos/, the deletion-request lookup.
import './index.css'
import './legal.css'

const API_URL = (import.meta.env.VITE_ANDRHO_API_URL || '').replace(/\/+$/, '')
const form = document.getElementById('deletion-lookup')
if (form) {
  const box = document.getElementById('deletion-status')
  const show = (html) => { box.innerHTML = html; box.hidden = false }
  const look = async (code) => {
    code = (code || '').trim().toUpperCase()
    if (!code) return
    try {
      const res = await fetch(`${API_URL}/public/meta/data-deletion/${encodeURIComponent(code)}`)
      const d = await res.json().catch(() => ({}))
      if (res.ok && d.status === 'done') {
        show(`<strong>Solicitud ${code}: completada.</strong> Borramos los datos que AndRho recibió de tu Facebook el ${new Date(d.completed_at).toLocaleString('es-GT', { dateStyle: 'long', timeStyle: 'short' })}.`)
      } else if (res.ok) {
        show(`<strong>Solicitud ${code}: en proceso.</strong> Se completa en un máximo de 30 días.`)
      } else {
        show(`No encontramos la solicitud ${code}. Revisa el código o llámanos.`)
      }
    } catch {
      show('No pudimos consultar tu solicitud. Inténtalo en un momento.')
    }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); look(form.codigo.value) })
  const fromURL = new URLSearchParams(window.location.search).get('codigo')
  if (fromURL) { form.codigo.value = fromURL; look(fromURL) }
}
