import { redes } from '../../lib/assets.js'

// Window view of the social-selling landing, right after VentaFacebook:
// selling from TikTok, on a surface that feels like short video (black, a
// vertical screen, cyan and red out of register). Inspired by it, not a
// copy: no logo or screens of TikTok's. TikTok doesn't let other apps read
// a live's comments, so here the order comes in by WhatsApp, and it says so.
const CYAN = '#25f4ee'
const RED = '#fe2c55'
const GLITCH = { textShadow: `-0.035em -0.02em 0 ${CYAN}, 0.035em 0.02em 0 ${RED}` }

function Side({ d, n }) {
  return (
    <span className="grid justify-items-center gap-0.5 text-[10px] font-bold">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="#fff"><path d={d} /></svg>
      {n}
    </span>
  )
}

export default function VentaTikTok() {
  return (
    <div className="bg-black text-white">
      <div className="grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[1.05fr_1fr] md:gap-10 lg:p-12">
        <div>
          <p className="text-sm font-bold text-white/70">Lives y videos en TikTok</p>
          <h2 id="venta-tiktok-title" className="mt-3 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-6xl" style={GLITCH}>
            Del video al pedido, por WhatsApp.
          </h2>
          <p className="mt-4 max-w-md text-base leading-snug text-white/75 sm:text-lg lg:text-xl">
            Pon tu enlace en el perfil. Tu cliente elige tamaño, sabor y extras tocando opciones en el chat, y el pedido entra solo a tu inventario.
          </p>
          <p className="mt-3 max-w-md text-sm leading-snug text-white/55">
            TikTok no deja que otras apps lean los comentarios de un live. Por eso aquí los pedidos llegan por WhatsApp.
          </p>
          <a href="/signup.html" className="mt-6 inline-flex h-12 items-center rounded px-7 font-bold text-white hover:brightness-110" style={{ background: RED }}>
            Quiero vender así
          </a>
        </div>

        <div aria-hidden="true" className="flex select-none items-center justify-center gap-4">
          <div className="relative hidden h-[min(27rem,60svh)] w-[min(15rem,34svh)] shrink-0 overflow-hidden rounded-3xl border border-white/20 bg-[#161823] sm:block">
            <img src={redes.publica} alt="" width="320" height="220" draggable="false" className="absolute left-0 top-[7%] w-full" />
            <div className="absolute bottom-[5.5rem] right-2.5 grid gap-2">
              <Side n="4.2 mil" d="M12 21C5 15.500 2 12 2 8.300 2 5.300 4.300 3 7.200 3 9.100 3 10.900 4 12 5.600 13.100 4 14.900 3 16.800 3 19.700 3 22 5.300 22 8.300 22 12 19 15.500 12 21Z" />
              <Side n="318" d="M12 3C6.500 3 2 6.600 2 11c0 2.500 1.500 4.800 3.800 6.200L5 21l4.600-2.200c.8.100 1.600.2 2.400.2 5.500 0 10-3.600 10-8s-4.500-8-10-8Z" />
              <Side n="96" d="M13 5v4C6 9.500 3 14 2 19c2.500-3.500 6-5 11-5v4l9-6.500L13 5Z" />
            </div>
            <div className="absolute inset-x-3 bottom-3 text-sm leading-snug">
              <p className="font-bold">@pizza.zona10</p>
              <p className="text-white/80">Arma la tuya 🍕</p>
              <span className="mt-1.5 inline-block rounded px-2 py-1 text-xs font-bold" style={{ background: RED }}>Pide en el enlace del perfil</span>
            </div>
          </div>
          <div className="w-full max-w-[17rem] rounded-2xl bg-[#efeae2] p-3 text-[13px] leading-snug text-[#111b21]">
            <p className="ml-auto w-fit rounded-lg bg-[#d9fdd3] px-2.5 py-1.5">Hola, quiero pedir de Pizzas del viernes</p>
            <div className="mt-2 rounded-lg bg-white px-2.5 py-2">
              <p><strong>Pizza</strong><br />¿Qué tamaño?</p>
              <p className="mt-1.5 border-t border-black/10 pt-1.5 text-center font-semibold text-[#027eb5]">Mediana · Q60</p>
              <p className="mt-1.5 border-t border-black/10 pt-1.5 text-center font-semibold text-[#027eb5]">Grande · Q85</p>
            </div>
            <p className="ml-auto mt-2 w-fit rounded-lg bg-[#d9fdd3] px-2.5 py-1.5">Grande</p>
            <p className="mt-2 rounded-lg bg-white px-2.5 py-2"><strong>¡Listo!</strong> Recibimos tu pedido por <strong>Q100</strong>, con envío.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
