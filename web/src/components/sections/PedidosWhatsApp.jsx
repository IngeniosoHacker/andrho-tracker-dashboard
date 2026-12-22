import { GENERAL } from '../../lib/campanas.js'

// The social-selling landing's WhatsApp orders: a sale opened from a post,
// completed in the chat by tapping options. Inspired by a chat app's look,
// not a copy: no logo or screens of theirs. ex: the example (campanas.js);
// titleId: the heading's id (the stage labels its window with it).
const GREEN = '#00a884'

export default function PedidosWhatsApp({ ex: biz = GENERAL, titleId = 'pedidos-title' }) {
  const o = biz.order
  return (
    <div className="h-full bg-[#f7f5f2] text-[#111b21]">
      <div className="h-1.5" style={{ background: GREEN }} />
      <div className="grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[1.05fr_1fr] md:gap-10 lg:p-12">
        <div>
          <p className="inline-flex rounded-md bg-[#d9fdd3] px-2.5 py-1 text-sm font-bold text-[#008069]">Pedidos por WhatsApp</p>
          <h2 id={titleId} className="mt-3 text-4xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            Tu cliente arma su pedido <span style={{ color: GREEN }}>tocando opciones.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-snug text-[#54656f] sm:text-lg lg:text-xl">
            Pones el enlace en tu publicación; en el chat elige tamaño, sabor, talla o extras, y al confirmar la venta entra a tu inventario.
          </p>
          <ul className="mt-5 hidden max-w-md sm:flex flex-wrap gap-2 text-sm font-semibold text-[#54656f]">
            {['Menús de restaurante', 'Pasteles por encargo', 'Tallas y colores', 'Envío o recoger'].map((x) => (
              <li key={x} className="rounded-full border border-black/10 bg-white px-3 py-1">{x}</li>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className="mx-auto w-full max-w-sm select-none rounded-2xl bg-[#efeae2] p-3 text-[13.5px] leading-snug shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
          <p className="mb-2 flex items-center gap-2 rounded-lg bg-white/70 px-2.5 py-2 font-semibold">
            <span className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-white" style={{ background: GREEN }}>{biz.store[0]}</span>
            {biz.store}
          </p>
          <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-[#d9fdd3] px-2.5 py-1.5">Hola, quiero pedir: {biz.sale}</p>
          <div className="mt-2 max-w-[90%] rounded-lg bg-white px-2.5 py-2">
            <p><strong>{o.item}</strong><br />{o.question}</p>
            {o.options.slice(0, 3).map(([name, price]) => (
              <p key={name} className="mt-1.5 border-t border-black/10 pt-1.5 text-center font-semibold text-[#027eb5]">{name} · {price}</p>
            ))}
          </div>
          <p className="ml-auto mt-2 w-fit rounded-lg bg-[#d9fdd3] px-2.5 py-1.5">{o.pick}</p>
          <p className="mt-2 max-w-[90%] rounded-lg bg-white px-2.5 py-2 text-[#54656f]">{o.extra}</p>
          <p className="mt-2 max-w-[90%] rounded-lg bg-white px-2.5 py-2"><strong>¡Listo!</strong> Recibimos tu pedido por <strong>{o.total}</strong>. Te avisamos cuando vaya en camino.</p>
        </div>
      </div>
    </div>
  )
}
