import { apiPost } from './authApi.js'
import { INITIAL_ANSWERS, STEPS, buildSubmission } from './survey.js'

// The signup (signup.html): two ways in, one way out.
//
//   rápida        a paragraph about the business. POST /analyzer/describe
//                 (Claude, or keyword rules) reads it into the survey's
//                 answers and the boarding pass; only the questions it
//                 didn't answer are asked.
//   personalizada every question of the survey.
//
// Then, in both, the brand (essence, logo), and only once everything is
// known, the suggestion: POST /analyzer/suggest blends the rules' ranking of
// modules with Claude's, into one package per plan of the catalog (Base,
// Despegue, En órbita, Galaxy) whose modules can be unchecked
// (none can exceed the plan's limit). Then "Te puede interesar": POST
// /plans/quote says what the plan includes, what the next one adds and the
// price with the add-ons picked. Last, the boarding pass (pre-filled from
// the paragraph) and checkout(), which creates the account and sets up its
// services. Prices and limits only come from andrho-api (internal/plans);
// nothing is charged yet (PAYMENTS_ENABLED=false).

// The survey's questions minus the open-text ones and the ones the signup
// asks on cards of its own (plan and contact).
const SKIP = ['currentSoftware', 'satisfactionReason', 'improvement', 'planInterest', 'contact']
export const QUESTION_STEPS = STEPS.filter((s) => !SKIP.includes(s.id))
export const questionSteps = (answers) => QUESTION_STEPS.filter((s) => !s.when || s.when(answers))

export { INITIAL_ANSWERS }

// Shorter than this, a description isn't worth reading (the API agrees).
export const MIN_DESCRIPTION = 15

// What the paragraph says: { answers, contact, brand, details, summary, source }.
export const describeBusiness = async (text) => (await apiPost('/analyzer/describe', { description: text.trim() })).description

// The suggestion, from everything the signup knows.
export const suggestSetup = (answers, description, brand) =>
  apiPost('/analyzer/suggest', { ...buildSubmission(answers), description: description.trim(), brand: { choice: brand.choice, essence: brand.essence.trim() } })

// The description's answers in the survey's shape: every field present,
// multi-select sector answers as lists (the API sends "a,b").
function surveyShape(extracted) {
  const a = { ...INITIAL_ANSWERS, sectorAnswers: {} }
  for (const [k, v] of Object.entries(extracted ?? {})) {
    if (k === 'sectorAnswers') continue
    if (k in a && v !== null && v !== undefined) a[k] = v
  }
  for (const [k, v] of Object.entries(extracted?.sectorAnswers ?? {})) {
    const step = QUESTION_STEPS.find((s) => s.id === k)
    a.sectorAnswers[k] = step?.kind === 'multi' ? String(v).split(',').filter(Boolean) : v
  }
  return a
}

const isEmpty = (v) => v === '' || v === 0 || v === null || v === undefined || (Array.isArray(v) && v.length === 0)

// Folds a description into the signup: answers fill only what's still
// empty (what the person already answered wins), and `covered` lists the
// question steps the paragraph answered, which the quick setup skips.
export function applyDescription(answers, d) {
  const extracted = { ...surveyShape(d.answers), ...d.details }
  const merged = { ...answers, sectorAnswers: { ...answers.sectorAnswers } }
  for (const [k, v] of Object.entries(extracted)) {
    if (k === 'sectorAnswers') {
      for (const [sk, sv] of Object.entries(v)) if (isEmpty(merged.sectorAnswers[sk])) merged.sectorAnswers[sk] = sv
    } else if (k in merged && isEmpty(merged[k]) && !isEmpty(v)) merged[k] = v
  }
  const covered = QUESTION_STEPS.filter((s) => (!s.when || s.when(extracted)) && s.valid(extracted)).map((s) => s.id)
  return { answers: merged, covered }
}

// The boarding pass and the brand, filled from the description where the
// person hasn't written anything yet.
export function prefillAccount(account, contact = {}) {
  const next = { ...account }
  for (const k of ['name', 'company', 'email', 'phone']) if (!next[k]?.trim() && contact[k]) next[k] = contact[k]
  return next
}
export function prefillBrand(brand, b = {}) {
  if (brand.choice) return brand
  if (b.essence) return { choice: b.has_brand === false ? 'ayuda' : 'tengo', essence: b.essence }
  if (b.has_brand === false) return { ...brand, choice: 'ayuda' }
  return brand
}

export const register = (payload) => apiPost('/auth/register', payload)

// The plan picked, what the next plan adds (most needed first) and the
// price of the add-ons selected: { plan, next_plan, features, quote }.
// `addons` is { featureId: qty }. With a discount code, also `discount`
// (the price with it) or `discount_error` (why it doesn't apply).
export const quotePlan = (plan, addons, needs, code) =>
  apiPost('/plans/quote', { plan, addons: addonList(addons), needs, code: code || '' })

export const addonList = (addons) => Object.entries(addons ?? {}).filter(([, q]) => q > 0).map(([feature_id, qty]) => ({ feature_id, qty }))

// "Continuar": the one way to buy. Today it creates the account without a
// payment (andrho-api stores account_plan with billing_status
// 'pending_payment'); when payments exist, andrho-api's PaymentProvider
// charges here and nothing in the UI changes.
export const checkout = ({ plan, addons, ...account }) => register({ ...account, plan, addons: addonList(addons) })

// Quetzales as the catalog writes them: Q1,200.
export const formatQ = (n) => `Q${Number(n || 0).toLocaleString('en-US')}`

// Plan ids before the catalog: Galáctico is now Galaxy.
export const normalizePlan = (id) => (id === 'galactico' ? 'galaxy' : id)

// The modules a package starts with for this business (the API's order).
export const defaultModules = (pkg) => pkg.modules.map((m) => m.key)

// What each provisioning job is called on the last card.
export const JOB_LABELS = {
  erp: 'Tu ERP (Odoo)',
  whatsapp: 'WhatsApp',
  website: 'Tu sitio web',
  meta: 'Facebook e Instagram',
}

export const JOB_STATUS = {
  pendiente: 'En cola',
  en_proceso: 'En proceso',
  listo: 'Listo',
  esperando_vps: 'Preparando el servidor',
  esperando_meta: 'Esperando a Meta',
  esperando_cliente: 'Te toca conectarlo',
  esperando_pago: 'Esperando tu pago',
  error: 'Se reintentará',
}

// Reads an image file as a data URL, after checking type and size (the API
// takes PNG, JPG or WebP up to 1 MB).
export function readLogo(file) {
  return new Promise((resolve, reject) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return reject(new Error('El logo debe ser PNG, JPG o WebP.'))
    if (file.size > 1024 * 1024) return reject(new Error('El logo no puede pesar más de 1 MB.'))
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('No pudimos leer el archivo.'))
    reader.readAsDataURL(file)
  })
}

// Half-finished signups survive a reload (never the password or the logo).
const DRAFT_KEY = 'andrho_signup_draft'
export function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY))
    return d && typeof d === 'object' ? d : null
  } catch {
    return null
  }
}
export function saveDraft(value) {
  try {
    if (value) localStorage.setItem(DRAFT_KEY, JSON.stringify(value))
    else localStorage.removeItem(DRAFT_KEY)
  } catch {
    // Storage blocked: the signup just won't resume.
  }
}

// The suggested modules that cost apart from the plan, and the add-on each
// brings: the website (built once + its upkeep; basic unless another level
// is picked) and Creators (one task a month).
export const SITE_ADDONS = ['sitio_basico', 'sitio_tienda', 'sitio_pro']
export const PRICED_MODULES = ['sitio_web', 'creators']

export function addonsForModules(modules, addons) {
  const next = { ...addons }
  if (modules.includes('sitio_web')) {
    if (!SITE_ADDONS.some((id) => next[id])) next.sitio_basico = 1
  } else for (const id of SITE_ADDONS) delete next[id]
  if (modules.includes('creators')) next.creator_task = next.creator_task || 1
  else delete next.creator_task
  return next
}

// What the add-ons add to the plan, from GET /plans' list prices:
// { monthly, once, lines: [{ key, label, monthly, once }] }. The next
// screen prices it again (POST /plans/quote) with the plan's own rules.
export function extrasPrice(addons, pricing) {
  const out = { monthly: 0, once: 0, lines: [] }
  for (const [id, qty] of Object.entries(addons)) {
    if (!qty) continue
    const site = (pricing.site_levels ?? []).find((l) => (l.feature_id || `sitio_${l.id}`) === id)
    if (site) {
      out.monthly += site.monthly
      out.once += site.setup
      out.lines.push({ key: 'sitio_web', label: site.label, monthly: site.monthly, once: site.setup })
      continue
    }
    const a = (pricing.addons ?? []).find((x) => x.feature_id === id)
    if (!a) continue
    out.monthly += a.price * qty
    out.lines.push({ key: id === 'creator_task' ? 'creators' : id, label: qty > 1 ? `${a.label} × ${qty}` : a.label, monthly: a.price * qty, once: 0 })
  }
  return out
}
