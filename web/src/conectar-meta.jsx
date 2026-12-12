import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// /conectar/meta/?t=<token>: connect the business's Facebook (the Page,
// Instagram and the catalog) from a single-use link that expires in 72
// hours (andrho-api meta_connect.go). After Facebook it comes back with
// ?r=ok&s=<select> to choose the Page. Phone first; plain words.

const API_URL = (import.meta.env.VITE_ANDRHO_API_URL || '').replace(/\/+$/, '')

async function api(path, opts = {}) {
  const res = await fetch(API_URL + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.message || 'Algo salió mal'), { status: res.status, data })
  return data
}

const RESULT = {
  cancelled: ['No se conectó', 'Cancelaste en Facebook. Puedes intentarlo otra vez con el mismo enlace mientras no venza.'],
  used: ['Este enlace ya se usó', 'Cada enlace sirve una sola vez. Pide uno nuevo en tu panel de AndRho o a quien te lo envió.'],
  no_pages: ['Tu cuenta no administra ninguna página', 'AndRho trabaja con páginas de Facebook, no con perfiles personales ni grupos. Crea una página y pide un enlace nuevo.'],
  error: ['No pudimos terminar', 'Facebook no respondió como esperábamos. Pide un enlace nuevo e inténtalo otra vez.'],
}
const STATUS = {
  used: RESULT.used,
  expired: ['Este enlace venció', 'Los enlaces duran 72 horas. Pide uno nuevo en tu panel de AndRho o a quien te lo envió.'],
  revoked: ['Este enlace ya no sirve', 'Se creó uno más nuevo. Usa el último que te enviaron.'],
  invalid: ['Este enlace no existe', 'Revisa que lo copiaste completo o pide uno nuevo.'],
}

function Shell({ children }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-10">
      <a href="/" className="mb-8 flex items-center gap-2 font-display text-xl font-bold text-[var(--color-ink)]">
        <img src="/images/logo/andrho-mark.png" alt="" className="h-7 w-7" /> AndRho
      </a>
      {children}
      <p className="mt-auto pt-10 text-xs text-[var(--color-muted)]">
        AndRho nunca publica ni envía nada sin tu aprobación. Puedes quitarle el acceso cuando quieras desde la configuración de tu Facebook.
      </p>
    </main>
  )
}

function Message({ title, body }) {
  return (
    <Shell>
      <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-[var(--color-ink-soft)]">{body}</p>
    </Shell>
  )
}

function ChoosePage({ s }) {
  const [pages, setPages] = useState(null)
  const [done, setDone] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    api(`/public/meta/link/pages?s=${encodeURIComponent(s)}`)
      .then((d) => {
        setPages(d.pages)
        const sel = d.pages.find((p) => p.selected)
        if (sel) setDone(sel)
      })
      .catch(() => setErr('El tiempo para elegir tu página terminó. Elígela en tu panel de AndRho, en Facebook e Instagram.'))
  }, [s])
  const choose = async (p) => {
    setErr('')
    try {
      await api('/public/meta/link/pages', { method: 'POST', body: JSON.stringify({ s, page_id: p.id }) })
      setDone(p)
    } catch (e) { setErr(e.message) }
  }
  if (err && !pages) return <Message title="Tu Facebook quedó conectado" body={err} />
  if (!pages) return <Shell><p className="text-[var(--color-muted)]">Cargando…</p></Shell>
  if (done) {
    return (
      <Message
        title="¡Listo! Tu Facebook quedó conectado"
        body={`AndRho trabaja con ${done.name}${done.instagram ? ' y su Instagram' : ''}. Ya puedes cerrar esta página: las sugerencias te llegan a tu panel y nada se publica sin que lo apruebes.${done.instagram ? '' : ' Para publicar también en Instagram, liga tu cuenta profesional a tu página en Meta Business Suite.'}`}
      />
    )
  }
  return (
    <Shell>
      <h1 className="font-display text-3xl font-bold tracking-tight">Elige tu página</h1>
      <p className="mt-3 text-[var(--color-ink-soft)]">Tu cuenta administra varias páginas. ¿Con cuál vendes?</p>
      <ul className="mt-6 grid gap-3">
        {pages.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => choose(p)}
              className="flex w-full items-center gap-3 rounded-2xl border border-[var(--color-border-strong)] bg-white px-4 py-4 text-left">
              {p.picture ? <img src={p.picture} alt="" className="h-10 w-10 rounded-full" /> : <span className="h-10 w-10 rounded-full bg-[var(--color-border-strong)]" />}
              <span className="flex-1">
                <span className="block font-semibold">{p.name}</span>
                <span className="text-sm text-[var(--color-muted)]">{p.instagram ? 'Con Instagram' : 'Sin Instagram ligado'}</span>
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>
      {err && <p className="mt-4 text-sm text-[var(--violet-deep)]">{err}</p>}
    </Shell>
  )
}

function Connect({ t }) {
  const [info, setInfo] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api(`/public/meta/link?t=${encodeURIComponent(t)}`).then(setInfo).catch((e) => setInfo({ status: (e.data && e.data.status) || 'invalid' }))
  }, [t])
  if (!info) return <Shell><p className="text-[var(--color-muted)]">Cargando…</p></Shell>
  if (info.status !== 'valid') {
    const [title, body] = STATUS[info.status] || STATUS.invalid
    return <Message title={title} body={body} />
  }
  const start = async () => {
    setBusy(true); setErr('')
    try {
      const { url } = await api('/public/meta/link/start', { method: 'POST', body: JSON.stringify({ t }) })
      window.location = url
    } catch (e) { setBusy(false); setErr(e.message) }
  }
  const expires = new Date(info.expires_at)
  return (
    <Shell>
      <p className="text-sm font-semibold uppercase tracking-wide text-[var(--color-muted)]">{info.company}</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Conecta tu Facebook con AndRho</h1>
      <p className="mt-4 text-lg leading-relaxed text-[var(--color-ink-soft)]">
        Con un solo paso, AndRho trabaja con tu página de Facebook, tu Instagram y tu catálogo. Tú sigues decidiendo: AndRho te sugiere y solo publica lo que apruebas.
      </p>
      <button type="button" className="btn-solid mt-8 w-full justify-center" onClick={start} disabled={busy || !info.meta_ready}>
        {busy ? 'Abriendo Facebook…' : 'Continuar con Facebook'}
      </button>
      {!info.meta_ready && <p className="mt-3 text-sm text-[var(--color-muted)]">La conexión con Facebook se activa cuando Meta apruebe a AndRho.</p>}
      {err && <p className="mt-3 text-sm text-[var(--violet-deep)]">{err}</p>}
      <p className="mt-3 text-sm text-[var(--color-muted)]">
        Necesitas ser administrador de la página. El enlace sirve una vez y vence el {expires.toLocaleString('es-GT', { dateStyle: 'long', timeStyle: 'short' })}.
      </p>
      <h2 className="mt-10 font-display text-xl font-bold">Lo que Facebook te va a preguntar, y para qué</h2>
      <ul className="mt-4 grid gap-3">
        {info.permissions.map((p) => (
          <li key={p.scope} className="rounded-2xl bg-white/70 px-4 py-3">
            <span className="block font-semibold">{p.title}</span>
            <span className="text-sm text-[var(--color-ink-soft)]">{p.why}</span>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

function Page() {
  const q = new URLSearchParams(window.location.search)
  const t = q.get('t'), r = q.get('r'), s = q.get('s')
  // Keep the token out of the browser's history once read.
  useEffect(() => { if (t || s) window.history.replaceState(null, '', window.location.pathname + (r ? `?r=${r}` : '')) }, [t, s, r])
  if (r === 'ok' && s) return <ChoosePage s={s} />
  if (r && RESULT[r]) return <Message title={RESULT[r][0]} body={RESULT[r][1]} />
  if (t) return <Connect t={t} />
  return <Message title="Abre el enlace que te enviaron" body="Este es el lugar para conectar tu Facebook con AndRho. Abre el enlace completo que te llegó por WhatsApp o por correo, o créalo en tu panel." />
}

createRoot(document.getElementById('root')).render(<StrictMode><Page /></StrictMode>)
