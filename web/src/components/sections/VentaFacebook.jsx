import { redes } from '../../lib/assets.js'

// Window view of the social-selling landing: selling in Facebook lives, on
// a surface that feels like a social feed (light grey, white cards, blue).
// Inspired by it, not a copy: no logo, icons or screens of Meta's.
const BLUE = '#0866ff'
const COMMENTS = [
  ['Ana', 'blusa roja 2', 'Apartada'],
  ['Luis', 'la 2!!', 'En fila'],
  ['Rosa', '¿hay en talla M?', ''],
]

export default function VentaFacebook() {
  return (
    <div className="bg-[#f0f2f5] text-[#050505]">
      <div className="h-1.5" style={{ background: BLUE }} />
      <div className="grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[1fr_1.05fr] md:gap-10 lg:p-12">
        <div>
          <p className="inline-flex rounded-md bg-[#e7f0ff] px-2.5 py-1 text-sm font-bold" style={{ color: BLUE }}>Lives en Facebook</p>
          <h2 id="venta-facebook-title" className="mt-3 text-4xl font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            El primero que comenta, <span style={{ color: BLUE }}>se lo lleva.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-snug text-[#65676b] sm:text-lg lg:text-xl">
            AndRho lee los comentarios de tu live, aparta el artículo, lo confirma por Messenger y te deja listas las tarjetas de envío.
          </p>
          <a href="/vende-en-vivo/" className="mt-6 inline-flex h-12 items-center rounded-lg px-6 font-bold text-white hover:brightness-95" style={{ background: BLUE }}>
            Ver cómo funciona
          </a>
        </div>

        <div aria-hidden="true" className="select-none rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
          <div className="flex items-center gap-3 p-3 sm:p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#8b5cf6] font-bold text-white">M</span>
            <div className="leading-tight">
              <p className="text-[15px] font-bold">Modas Cristi</p>
              <p className="text-[13px] text-[#65676b]">está en vivo · Ahora</p>
            </div>
          </div>
          <div className="relative bg-[#0b1020]">
            <img src={redes.enVivo} alt="" width="320" height="220" draggable="false" className="mx-auto h-[min(9rem,18svh)] w-auto sm:h-[min(13rem,24svh)]" />
            <span className="absolute left-3 top-3 rounded bg-[#e41e3f] px-2 py-0.5 text-xs font-bold text-white">EN VIVO</span>
            <span className="absolute right-3 top-3 hidden rounded sm:block bg-black/60 px-2 py-0.5 text-xs font-bold text-white">248 viendo</span>
          </div>
          <ul className="space-y-2 p-3 sm:p-4">
            {COMMENTS.map(([who, text, tag], i) => (
              <li key={who} className={`items-start gap-2 ${i === 2 ? 'hidden sm:flex' : 'flex'}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e4e6eb] text-sm font-bold text-[#65676b]">{who[0]}</span>
                <span className="rounded-2xl bg-[#f0f2f5] px-3 py-1.5 text-sm leading-snug"><strong className="block text-[13px]">{who}</strong>{text}</span>
                {tag && <span className={`mt-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${tag === 'Apartada' ? 'bg-[#e6f7ec] text-[#1a7f3c]' : 'bg-[#e4e6eb] text-[#65676b]'}`}>{tag}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
