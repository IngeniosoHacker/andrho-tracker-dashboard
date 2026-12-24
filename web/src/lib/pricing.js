import { useEffect, useState } from 'react'
import { apiGet } from './authApi.js'

// The landing's pricing window (components/sections/Precios.jsx).
//
// Prices only live in andrho-api (internal/plans); the landing reads them
// from GET /plans. FALLBACK is a copy for the first paint and for when the
// API can't be reached, so the section never shows empty — keep it in step
// with the catalog (internal/plans/catalog.go, site.go).
const FALLBACK = {
  currency: 'GTQ',
  annual_months: 11,
  overage: {"dte_cents": 25, "orders_pack": 100, "orders_price": 99, "commands_pack": 100, "commands_price": 25, "grace_percent": 10, "grace_hours": 72},
  plans: [
    {"id": "base", "capabilities": {"branches": 1, "digital_orders": 50, "dte": 100, "fel": true, "full_site": false, "live_sale": true, "store": false, "website": false}, "name": "Base", "label": "Un local", "price": 249, "tagline": "Tu negocio completo, en un local.", "includes": ["1 sucursal", "50 pedidos digitales al mes (WhatsApp y en vivo)", "100 facturas FEL al mes", "Usuarios ilimitados", "Todo el ERP: inventario, punto de venta, compras, finanzas, planilla, agenda y CRM", "Facebook e Instagram: 8 publicaciones al mes", "Venta en vivo y pedidos por WhatsApp", "Tu propio WhatsApp: tus compradores ven tu nombre y tu número", "AndRho por WhatsApp: 30 avisos y comandos al mes", "5 sugerencias de AndRho al mes", "Migración de tus datos: hasta 1,000 filas", "Soporte por chat"]},
    {"id": "despegue", "capabilities": {"branches": 3, "digital_orders": 300, "dte": 250, "fel": true, "full_site": false, "live_sale": true, "store": false, "website": false}, "name": "Despegue", "label": "En crecimiento", "price": 499, "tagline": "De 2 a 4 locales, o venta en línea todos los días.", "includes": ["3 sucursales", "300 pedidos digitales al mes (WhatsApp y en vivo)", "250 facturas FEL al mes", "Usuarios ilimitados", "Todo el ERP: inventario, punto de venta, compras, finanzas, planilla, agenda y CRM", "Facebook e Instagram: 30 publicaciones al mes", "Venta en vivo y pedidos por WhatsApp", "Tu propio WhatsApp: tus compradores ven tu nombre y tu número", "AndRho por WhatsApp: 100 avisos y comandos al mes", "15 sugerencias de AndRho al mes", "Migración de tus datos: hasta 5,000 filas", "Soporte por chat"]},
    {"id": "en_orbita", "capabilities": {"branches": 6, "digital_orders": 1000, "dte": 500, "fel": true, "full_site": false, "live_sale": true, "store": false, "website": false}, "name": "En órbita", "label": "Pro", "price": 899, "tagline": "Varios locales, cada uno con su encargado.", "includes": ["6 sucursales", "1,000 pedidos digitales al mes (WhatsApp y en vivo)", "500 facturas FEL al mes", "Usuarios ilimitados", "Todo el ERP: inventario, punto de venta, compras, finanzas, planilla, agenda y CRM", "Facebook e Instagram: 90 publicaciones al mes", "Venta en vivo y pedidos por WhatsApp", "Tu propio WhatsApp: tus compradores ven tu nombre y tu número", "AndRho por WhatsApp: 200 avisos y comandos al mes", "40 sugerencias de AndRho al mes", "Migración de tus datos: hasta 5,000 filas", "Soporte por chat con prioridad"]},
    {"id": "galaxy", "capabilities": {"branches": 15, "digital_orders": 3000, "dte": 1000, "fel": true, "full_site": false, "live_sale": true, "store": false, "website": false}, "name": "Galaxy", "label": "Cadenas", "price": 1799, "tagline": "Tu cadena completa. Nada se queda en tierra.", "includes": ["15 sucursales", "3,000 pedidos digitales al mes (WhatsApp y en vivo)", "1,000 facturas FEL al mes", "Usuarios ilimitados", "Todo el ERP: inventario, punto de venta, compras, finanzas, planilla, agenda y CRM", "Facebook e Instagram: 200 publicaciones al mes", "Venta en vivo y pedidos por WhatsApp", "Tu propio WhatsApp: tus compradores ven tu nombre y tu número", "AndRho por WhatsApp: 300 avisos y comandos al mes, también en tu propio número", "100 sugerencias de AndRho al mes", "Migración de tus datos: hasta 5,000 filas", "Soporte por chat con prioridad y 30 min de llamada al mes"]},
  ],
  addons: [
    {"feature_id": "sucursal_extra", "label": "Sucursal adicional", "detail": "Una sucursal más, con sus ventas, su inventario y su caja.", "price": 149, "capacity": true, "unit": "1 sucursal"},
    {"feature_id": "pedidos_extra", "label": "100 pedidos digitales más", "detail": "Cien pedidos más al mes por WhatsApp y en vivo.", "price": 99, "capacity": true, "unit": "100 pedidos al mes"},
    {"feature_id": "comandos_extra", "label": "100 avisos o comandos más", "detail": "Cien avisos o comandos más de AndRho por WhatsApp al mes.", "price": 25, "capacity": false, "unit": "100 al mes"},
    {"feature_id": "creator_task", "label": "Tarea de Creators", "detail": "Un diseñador o programador hace una tarea para ti cada mes.", "price": 399, "capacity": false, "unit": "1 tarea al mes"},
    {"feature_id": "soporte_llamada", "label": "Soporte por llamada", "detail": "Una hora al mes en llamada con una persona de AndRho.", "price": 175, "capacity": false, "unit": "1 hora al mes"},
  ],
  site_levels: [
    {"id": "basico", "feature_id": "sitio_basico", "label": "Sitio web + SEO básico", "setup": 1500, "monthly": 199, "detail": "Tu sitio en <nombre>.web.andrho.com, hecho por Creators y listo para Google."},
    {"id": "tienda", "feature_id": "sitio_tienda", "label": "Sitio web con tienda en línea", "setup": 2500, "monthly": 199, "detail": "Tu sitio y tu tienda: tus productos se venden en línea y aparecen en Google."},
    {"id": "pro", "feature_id": "sitio_pro", "label": "Sitio pro", "setup": 4000, "monthly": 199, "detail": "Tienda, una página por sucursal y por servicio, y blog o landings de Creators."},
  ],
}

// The plan the window highlights: the middle of the catalog, where most
// small businesses land (the signup then recommends the one each business
// can actually sustain).
export const HIGHLIGHT = 'despegue'

export const money = (n) => `Q${Number(n).toLocaleString('en-US')}`

let cached = null

// { plans, addons, site_levels, overage, annual_months } — the fallback right away, the API's once it answers.
export function usePricing() {
  const [data, setData] = useState(cached ?? FALLBACK)
  useEffect(() => {
    if (cached) return
    let alive = true
    apiGet('/plans')
      .then((d) => {
        if (!d?.plans?.length) return
        cached = { ...FALLBACK, ...d, site_levels: d.site_levels?.length ? d.site_levels : FALLBACK.site_levels, addons: d.addons?.length ? d.addons : FALLBACK.addons }
        if (alive) setData(cached)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return data
}

// The three kinds of website, for people: a short name and what each one
// adds over the one before (internal/plans/catalog.go: Website, Store,
// FullSite). Prices and the long label stay in the API's site_levels.
export const SITE_KINDS = {
  basico: { name: 'Sitio', adds: ['Tu negocio en <nombre>.web.andrho.com', 'Hecho por Creators', 'SEO básico: sitemap y listo para Google'] },
  tienda: { name: 'Sitio con tienda', adds: ['Todo lo del sitio', 'Tienda en línea: tus productos se venden ahí', 'Tus productos aparecen en Google'] },
  pro: { name: 'Sitio pro', adds: ['Todo lo de la tienda', 'Una página por sucursal y por servicio', 'Blog y landings de Creators'] },
}

// The level a plan includes (0 none, 1 básico, 2 tienda, 3 pro), from its
// capabilities, like plans.IncludedSite in the API.
export function includedSiteRank(plan) {
  const c = plan.capabilities ?? {}
  return c.full_site ? 3 : c.store ? 2 : c.website ? 1 : 0
}

// What each site level costs on a plan (plans.SiteOptions): levels under
// the included one are covered, the included one is free, higher ones cost
// the difference. Returns [{ level, state: 'covered'|'included'|'buy', setup, monthly }].
export function siteOptionsFor(plan, levels) {
  const inc = includedSiteRank(plan)
  const base = inc ? levels[inc - 1] : null
  return levels.map((level, i) => {
    const rank = i + 1
    if (rank < inc) return { level, state: 'covered', setup: 0, monthly: 0 }
    if (rank === inc) return { level, state: 'included', setup: 0, monthly: 0 }
    return {
      level,
      state: 'buy',
      setup: level.setup - (base?.setup ?? 0),
      monthly: level.monthly - (base?.monthly ?? 0),
    }
  })
}
