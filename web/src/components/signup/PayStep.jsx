import { useEffect, useRef, useState } from 'react'
import { TOKEN_KEYS } from '../../lib/authApi.js'
import { formatQ } from '../../lib/signup.js'

const API_URL = (import.meta.env.VITE_ANDRHO_API_URL || '').replace(/\/+$/, '')
const RECURRENTE = 'https://app.recurrente.com'
// The dashboard's Configuración confirms this one if the person pays in
// another tab and comes back there (public/dashboard/js/payments.js).
const PENDING = 'andrho_pending_checkout'

async function api(path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem(TOKEN_KEYS.access)}` },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || data.message || 'No pudimos abrir el pago.')
  return data
}

// Recurrente can take a moment after its success message.
async function confirm(id) {
  for (let i = 0; i < 5; i++) {
    const r = await api('/account/billing/confirm', { checkout_id: id })
    if (r.paid) return true
    await new Promise((res) => setTimeout(res, 1500 * (i + 1)))
  }
  return false
}

// The signup's last step (pay before we prepare): Recurrente's checkout
// inside the page (embed=true; it reports with postMessage), or in another
// tab. The API asks Recurrente before anything starts.
// A package with a website pays its construction right after the plan
// (Recurrente can't charge both in one checkout). onPaid(final) after
// each payment; final once nothing is left to pay.
export default function PayStep({ done, onPaid }) {
  const setupDue = (done.discount ? done.discount.setup_final : done.checkout?.quote?.setupTotal) > 0
  const [kind, setKind] = useState('plan')
  const [state, setState] = useState('opening') // opening | ready | processing | failed | confirming | late | error
  const [msg, setMsg] = useState('')
  const [ch, setCh] = useState(null)
  const frame = useRef(null)

  useEffect(() => {
    let alive = true
    setCh(null)
    setState('opening')
    api('/account/billing/checkout', { kind, return_url: `${window.location.origin}/dashboard/#/configuracion` })
      .then((r) => {
        if (!alive) return
        localStorage.setItem(PENDING, r.checkout_id)
        setCh(r)
        setState('ready')
      })
      .catch((err) => {
        if (!alive) return
        setMsg(err.message)
        setState('error')
      })
    return () => {
      alive = false
    }
  }, [kind])

  useEffect(() => {
    if (!ch) return
    const onMessage = async (e) => {
      if (e.origin !== RECURRENTE || typeof e.data?.type !== 'string' || e.source !== frame.current?.contentWindow) return
      if (e.data.type === 'recurrente-plugin:payment-in-progress') setState('processing')
      else if (e.data.type === 'recurrente-plugin:payment-failed') setState('failed')
      else if (e.data.type === 'recurrente-plugin:payment-success') {
        setState('confirming')
        try {
          if (await confirm(ch.checkout_id)) {
            localStorage.removeItem(PENDING)
            const last = kind === 'setup' || !setupDue
            onPaid(last)
            if (!last) setKind('setup')
          } else setState('late')
        } catch (err) {
          setMsg(err.message)
          setState('error')
        }
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [ch, kind, setupDue, onPaid])

  const monthly = ch?.monthly ?? done.discount?.monthly_final ?? done.checkout?.quote?.total
  const setup = ch?.setup ?? done.discount?.setup_final ?? done.checkout?.quote?.setupTotal
  return (
    <section aria-labelledby="pay-title" className="mt-6 rounded-2xl border border-[var(--window-teal)]/50 bg-white/80 p-4 sm:p-5">
      {kind === 'plan' ? (
        <>
          <h2 id="pay-title" className="text-xl font-bold">{setupDue ? 'Paso 1 de 2: activa tu plan' : 'Último paso: activa tu plan'}</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            {monthly != null ? `${formatQ(monthly)} al mes` : 'Tu plan'}
            {ch?.test ? ' (pago de prueba)' : ''}, con tu tarjeta. El cobro se repite cada mes y puedes cancelarlo cuando quieras.
            En cuanto se confirme, empezamos a preparar tu cuenta.
          </p>
        </>
      ) : (
        <>
          <p role="status" className="text-sm font-semibold text-[var(--window-teal)]">✓ Tu plan está activo: ya estamos preparando tu cuenta.</p>
          <h2 id="pay-title" className="mt-2 text-xl font-bold">Paso 2 de 2: la construcción de tu sitio</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">
            {formatQ(setup)} una sola vez{ch?.test ? ' (pago de prueba)' : ''}. En cuanto se confirme, un Creator empieza tu sitio.
            Si prefieres, págalo después desde tu panel: Configuración → Tu pago.
          </p>
        </>
      )}
      {state === 'opening' && <p className="mt-4 text-sm text-[var(--color-muted)]">Abriendo el pago…</p>}
      {state === 'error' && (
        <p role="alert" className="mt-4 text-sm text-[var(--violet-deep)]">
          {msg || 'No pudimos abrir el pago.'} Puedes pagar después desde tu panel: Configuración → Tu pago.
        </p>
      )}
      {state === 'processing' && <p role="status" className="mt-4 text-sm font-semibold">Procesando tu pago…</p>}
      {state === 'failed' && <p role="alert" className="mt-4 text-sm text-[var(--violet-deep)]">Tu tarjeta no pasó. Revisa los datos o prueba con otra.</p>}
      {state === 'confirming' && <p role="status" className="mt-4 text-sm font-semibold">Confirmando tu pago…</p>}
      {state === 'late' && (
        <p role="status" className="mt-4 text-sm">Recurrente aún no confirma el pago. En unos minutos se verá en tu panel; no lo intentes de nuevo.</p>
      )}
      {ch && state !== 'confirming' && state !== 'late' && (
        <>
          <iframe
            ref={frame}
            title="Pago con Recurrente"
            src={`${ch.checkout_url}${ch.checkout_url.includes('?') ? '&' : '?'}embed=true`}
            allow="payment"
            className="mt-4 h-[1000px] w-full rounded-xl border-0 bg-white"
          />
          <p className="mt-2 text-xs text-[var(--color-muted)]">
            Tus datos de tarjeta van directo a Recurrente. ¿No carga?{' '}
            <a href={ch.checkout_url} target="_blank" rel="noopener noreferrer" className="underline">
              Abre el pago en otra pestaña
            </a>{' '}
            y luego entra a tu panel.
          </p>
        </>
      )}
    </section>
  )
}
