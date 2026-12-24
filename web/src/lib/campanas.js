// The social-selling examples and the campaign landings (/redes/<slug>/):
// one page per kind of ad, reached only from its ad (not linked from the
// main landing, not in the sitemap, noindex). Every name is generic: no
// real business or person, ever.

// The examples a page shows: the store's live, its video and an order.
export const GENERAL = {
  store: 'Tu negocio', handle: '@tunegocio',
  comments: [['Clienta', 'producto 1'], ['Cliente', 'yo el 1!!'], ['Alguien más', '¿tienen envío?']],
  video: 'Lo nuevo de la semana',
  sale: 'Tu catálogo',
  order: { item: 'Tu producto', question: '¿Qué tamaño?', options: [['Mediano', 'Q100'], ['Grande', 'Q130']], pick: 'Grande', extra: 'Extras: envoltura de regalo', total: 'Q145' },
}

const ex = (o) => ({ ...GENERAL, ...o })

const COMMON_FAQ = [
  ['¿Mis clientes tienen que instalar algo?', 'No. Comentan como siempre y piden desde el WhatsApp que ya usan.'],
  ['¿AndRho cobra por mí?', 'No. Tú recibes el pago como hoy: efectivo, transferencia o tu link de pago. AndRho no cobra comisión por venta.'],
  ['¿Desde cuándo funciona?', 'Hoy mismo creas tu cuenta. La conexión con Facebook, Instagram y WhatsApp se abre a todos los negocios cuando Meta apruebe a AndRho; mientras, preparamos tu cuenta, tu inventario y tus ventas.'],
]

export const CAMPAIGNS = [
  {
    slug: 'restaurantes', name: 'restaurantes',
    eyebrow: 'Para restaurantes y comida a domicilio',
    title: 'Tu menú, pedido por WhatsApp.',
    sub: 'Publica tu menú en Facebook, Instagram y TikTok. Tus clientes eligen término, extras y bebida tocando opciones, y el pedido llega listo a tu cocina y a tu inventario.',
    lives: false,
    example: ex({ store: 'Tu restaurante', handle: '@turestaurante', video: 'Arma tu combo 🍔', sale: 'Menú de la casa',
      order: { item: 'Hamburguesa doble', question: '¿Qué término?', options: [['Medio', 'Q55'], ['Bien cocida', 'Q55']], pick: 'Medio', extra: 'Extras: queso, tocino · Bebida: limonada', total: 'Q83.50' } }),
    includes: ['Tu menú con opciones, extras y combos', 'Envío o recoger, con el costo de envío que tú pones', 'Cada pedido entra a tu ERP como venta', 'Avisas "va en camino" desde el panel', 'Te sugerimos qué platillo publicar y a qué hora', 'Factura electrónica FEL incluida'],
    faq: [['¿Sirve para varios platillos y combos?', 'Sí. Cada platillo tiene sus preguntas: tamaño, término, extras con precio, bebida. El cliente las contesta tocando botones y el total se calcula solo.'], ...COMMON_FAQ],
  },
  {
    slug: 'postres', name: 'reposterías',
    eyebrow: 'Para reposterías y pasteles por encargo',
    title: 'Pasteles por encargo, sin perder un pedido.',
    sub: 'Enseña tus postres en un live o en un video. Tus clientes eligen porciones, sabor y decoración en tu WhatsApp, y cada encargo queda anotado con su fecha y su total.',
    lives: true,
    example: ex({ store: 'Tu repostería', handle: '@tureposteria', video: 'Pasteles personalizados 🎂', sale: 'Pasteles por encargo',
      comments: [['Clienta', 'pastel 3 leches 2'], ['Cliente', 'yo el 2!!'], ['Alguien más', '¿hacen sin azúcar?']],
      order: { item: 'Pastel', question: '¿De cuántas porciones?', options: [['8 porciones', 'Q120'], ['16 porciones', 'Q210']], pick: '16 porciones', extra: 'Sabor: chocolate · Mensaje: “Feliz cumple”', total: 'Q225' } }),
    includes: ['Encargos con porciones, sabor y decoración', 'Lives donde el primero que comenta se lo lleva', 'Tu catálogo de postres en Facebook e Instagram', 'Cada encargo entra a tu ERP como venta', 'Clientes frecuentes con descuento, si quieres', 'Factura electrónica FEL incluida'],
    faq: [['¿Puedo pedir un mensaje para el pastel?', 'Sí: el cliente elige la decoración en opciones y escribe el mensaje en las indicaciones del pedido.'], ...COMMON_FAQ],
  },
  {
    slug: 'ropa', name: 'tiendas de ropa',
    eyebrow: 'Para tiendas de ropa y accesorios',
    title: 'Haz tu live. Los pedidos se arman solos.',
    sub: 'En Facebook, el primero que comenta se lo lleva y confirma por Messenger. En TikTok y en tus publicaciones, tu clienta elige talla y color en tu WhatsApp. Tú terminas con los envíos listos.',
    lives: true,
    example: ex({ store: 'Tu tienda', handle: '@tutienda', video: 'Llegaron blusas nuevas ✨', sale: 'Colección nueva',
      comments: [['Clienta', 'blusa roja 2'], ['Cliente', 'la 2!!'], ['Alguien más', '¿hay en talla M?']],
      order: { item: 'Blusa floreada', question: '¿Qué talla?', options: [['S', 'Q85'], ['M', 'Q85'], ['L', 'Q85']], pick: 'M', extra: 'Color: rojo', total: 'Q110' } }),
    includes: ['Apartados en tus lives de Facebook', 'Confirmación por Messenger con un botón', 'Tallas y colores en tu WhatsApp', 'Tarjetas de envío listas para imprimir', 'Lo que no se vendió se publica solo', 'Tu inventario se aparta: nunca vendes dos veces la misma prenda'],
    faq: [['¿Funciona con mi perfil personal o en grupos?', 'No: Facebook solo deja conectar páginas. Si hoy vendes desde tu perfil, te ayudamos a crear tu página.'], ...COMMON_FAQ],
  },
  {
    slug: 'en-vivo', name: 'quien vende en vivo',
    eyebrow: 'Para quien vende en vivo',
    title: 'Vende en tus lives de Facebook y TikTok.',
    sub: 'En Facebook, AndRho aparta con el primer comentario y confirma por Messenger. En TikTok, tu enlace lleva a un pedido por WhatsApp. Todo cae en tu inventario y en tus envíos.',
    lives: true,
    example: GENERAL,
    includes: ['Apartados con el primer comentario', 'Confirmación por Messenger con un botón', 'Pedidos por WhatsApp desde TikTok', 'Tarjetas de envío listas para imprimir', 'Métricas de cada live', 'Lo que no se vendió se publica solo'],
    faq: [['¿Funciona con Instagram?', 'Publicamos en Instagram por ti; los apartados en vivo empiezan con Facebook.'], ...COMMON_FAQ],
  },
]

export const findCampaign = (slug) => CAMPAIGNS.find((c) => c.slug === slug)
export const campaignUrl = (c) => `/redes/${c.slug}/`
