import { redes } from '../../lib/assets.js'
import { GENERAL } from '../../lib/campanas.js'
import { easeInOutCubic, seg } from '../../lib/motion.js'

// The social-selling landing's live sales: one window. The Facebook live
// comes first; scrolling on, it folds up like a sheet of paper and TikTok
// is underneath. Both are inspired by each network, not copies: no logos,
// icons or screens of theirs. `t` is the stage's scroll (lib/landing.js).
export const FOLD = [2.25, 2.85]
const BLUE = '#0866ff'
const CYAN = '#25f4ee'
const RED = '#fe2c55'

export default function VentaEnVivo({ t = 0 }) {
  return <LiveFold p={easeInOutCubic(seg(t, FOLD[0], FOLD[1]))} ex={GENERAL} />
}

// p: 0 = Facebook, 1 = folded away, TikTok. ex: the examples (campanas.js).
// titleId: the Facebook heading's id (the stage labels its window with it).
export function LiveFold({ p, ex: biz, titleId = 'en-vivo-title' }) {
  return (
    <div className="grid [perspective:1800px]">
      <div className="[grid-area:1/1]" style={{ transform: `scale(${0.94 + 0.06 * p})` }} inert={p < 0.5}>
        <TikTokLive ex={biz} />
      </div>
      <div
        className="relative [grid-area:1/1] [backface-visibility:hidden]"
        style={{ transformOrigin: 'top center', transform: `rotateX(${p * 100}deg)`, visibility: p > 0.99 ? 'hidden' : 'visible' }}
        inert={p >= 0.5}
      >
        <FacebookLive ex={biz} titleId={titleId} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: p * 0.55 }} />
      </div>
    </div>
  )
}

export function FacebookLive({ ex: biz, titleId = 'en-vivo-title' }) {
  return (
    <div className="h-full bg-[#f0f2f5] text-[#050505]">
      <div className="h-1.5" style={{ background: BLUE }} />
      <div className="grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[1fr_1.05fr] md:gap-10 lg:p-12">
        <div>
          <p className="inline-flex rounded-md bg-[#e7f0ff] px-2.5 py-1 text-sm font-bold" style={{ color: BLUE }}>Ventas en vivo · Facebook</p>
          <h2 id={titleId} className="mt-3 text-4xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            El primero que comenta, <span style={{ color: BLUE }}>se lo lleva.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-snug text-[#65676b] sm:text-lg lg:text-xl">
            AndRho lee los comentarios de tu live, aparta, confirma por Messenger y te deja listas las tarjetas de envío.
          </p>
          <p className="mt-5 hidden text-sm font-semibold text-[#65676b] md:block">Sigue bajando: también vendes en TikTok ↓</p>
        </div>
        <div aria-hidden="true" className="select-none rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-3 p-3 sm:p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#8b5cf6] font-bold text-white">{biz.store[0]}</span>
            <div className="leading-tight">
              <p className="text-[15px] font-bold">{biz.store}</p>
              <p className="text-[13px] text-[#65676b]">está en vivo · Ahora</p>
            </div>
          </div>
          <div className="relative bg-[#0b1020]">
            <img src={redes.enVivo} alt="" width="320" height="220" draggable="false" className="mx-auto h-[min(8.5rem,17svh)] w-auto sm:h-[min(12rem,22svh)]" />
            <span className="absolute left-3 top-3 rounded bg-[#e41e3f] px-2 py-0.5 text-xs font-bold text-white">EN VIVO</span>
            <span className="absolute right-3 top-3 hidden rounded bg-black/60 px-2 py-0.5 text-xs font-bold text-white sm:block">248 viendo</span>
          </div>
          <ul className="space-y-2 p-3 sm:p-4">
            {biz.comments.map(([who, text], i) => (
              <li key={who} className={`items-start gap-2 ${i === 2 ? 'hidden sm:flex' : 'flex'}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e4e6eb] text-sm font-bold text-[#65676b]">{who[0].toUpperCase()}</span>
                <span className="rounded-2xl bg-[#f0f2f5] px-3 py-1.5 text-sm leading-snug"><strong className="block text-[13px]">{who}</strong>{text}</span>
                {i < 2 && <span className={`mt-2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${i === 0 ? 'bg-[#e6f7ec] text-[#1a7f3c]' : 'bg-[#e4e6eb] text-[#65676b]'}`}>{i === 0 ? 'Apartado' : 'En fila'}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Side({ d, n }) {
  return (
    <span className="grid justify-items-center gap-0.5 text-[10px] font-bold">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff"><path d={d} /></svg>
      {n}
    </span>
  )
}

export function TikTokLive({ ex: biz }) {
  return (
    <div className="h-full bg-black text-white">
      <div className="grid h-full items-center gap-6 p-5 sm:p-8 md:grid-cols-[1.05fr_1fr] md:gap-10 lg:p-12">
        <div>
          <p className="text-sm font-bold text-white/70">Ventas en vivo · TikTok</p>
          <p className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-6xl" style={{ textShadow: `-0.035em -0.02em 0 ${CYAN}, 0.035em 0.02em 0 ${RED}` }}>
            Del video al pedido.
          </p>
          <p className="mt-4 max-w-md text-base leading-snug text-white/75 sm:text-lg lg:text-xl">
            Pon tu enlace en el perfil o en el live: quien lo toca hace su pedido en tu WhatsApp, con opciones.
          </p>
          <p className="mt-3 hidden max-w-md text-sm leading-snug text-white/55 sm:block">
            TikTok no deja que otras apps lean los comentarios de un live. Por eso aquí los pedidos llegan por WhatsApp.
          </p>
        </div>
        <div aria-hidden="true" className="relative mx-auto h-[min(25rem,40svh)] w-[min(14rem,23svh)] select-none overflow-hidden rounded-3xl border border-white/20 bg-[#161823] md:h-[min(25rem,52svh)] md:w-[min(14rem,30svh)]">
          <img src={redes.publica} alt="" width="320" height="220" draggable="false" className="absolute left-0 top-[7%] w-full" />
          <div className="absolute bottom-[5.5rem] right-2.5 grid gap-2">
            <Side n="4.2 mil" d="M12 21C5 15.500 2 12 2 8.300 2 5.300 4.300 3 7.200 3 9.100 3 10.900 4 12 5.600 13.100 4 14.900 3 16.800 3 19.700 3 22 5.300 22 8.300 22 12 19 15.500 12 21Z" />
            <Side n="318" d="M12 3C6.500 3 2 6.600 2 11c0 2.500 1.500 4.800 3.800 6.200L5 21l4.600-2.200c.8.100 1.600.2 2.400.2 5.500 0 10-3.600 10-8s-4.500-8-10-8Z" />
            <Side n="96" d="M13 5v4C6 9.500 3 14 2 19c2.500-3.500 6-5 11-5v4l9-6.500L13 5Z" />
          </div>
          <div className="absolute inset-x-3 bottom-3 text-xs leading-snug sm:text-sm">
            <p className="font-bold">{biz.handle}</p>
            <p className="text-white/80">{biz.video}</p>
            <span className="mt-1.5 inline-block rounded px-2 py-1 text-xs font-bold" style={{ background: RED }}>Pide en el enlace del perfil</span>
          </div>
        </div>
      </div>
    </div>
  )
}
