/**
 * Google Tag Manager + Meta Pixel + UTM persistence.
 *
 * GTM is injected after the page "load" event (or on first interaction,
 * whichever comes first) so it never competes with the hero image for
 * bandwidth. Page views are still recorded because the injection happens
 * within ~1–2s for every visitor.
 */
declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}

const GTM_ID = import.meta.env.VITE_GTM_ID || 'GTM-M8DW7CQ8'
const META_PIXEL_ID = '2527815774296141'
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
export type UtmKey = (typeof UTM_KEYS)[number]
// Click ids + Google Ads ValueTrack params forwarded to the Smart Sales CRM
const CLICK_IDS = ['gclid', 'fbclid', 'wbraid', 'gbraid', 'matchtype', 'adgroupid', 'creative'] as const
const STORAGE_KEY = 'v2b_attribution'

export function pushEvent(event: string, data: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...data })
}

let gtmLoaded = false
function injectGtm() {
  if (gtmLoaded || !GTM_ID) return
  gtmLoaded = true
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(s)
}

/**
 * Meta Pixel — official base code. The fbq queue is created right away (so
 * PageView and later events are never lost); fbevents.js itself is loaded
 * with GTM, after "load" or on first interaction.
 */
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  push: Fbq
  loaded: boolean
  version: string
}
function initMetaPixel() {
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq }
  if (!META_PIXEL_ID || w.fbq) return
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args)
    else n.queue.push(args)
  } as Fbq
  n.push = n
  n.loaded = true
  n.version = '2.0'
  n.queue = []
  w.fbq = n
  if (!w._fbq) w._fbq = n
  n('init', META_PIXEL_ID)
  n('track', 'PageView')
}

let pixelLoaded = false
function injectMetaPixel() {
  if (pixelLoaded || !META_PIXEL_ID) return
  pixelLoaded = true
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(s)
}

export function initTracking() {
  captureAttribution()
  initMetaPixel()
  const trigger = () => {
    injectGtm()
    injectMetaPixel()
  }
  const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const
  events.forEach((e) => window.addEventListener(e, trigger, { once: true, passive: true }))
  const afterLoad = () => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1))
    idle(trigger, { timeout: 1500 })
  }
  if (document.readyState === 'complete') afterLoad()
  else window.addEventListener('load', afterLoad, { once: true })
}

/** Stores UTMs / click ids from the landing URL so they survive navigation. */
function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search)
    const found: Record<string, string> = {}
    ;[...UTM_KEYS, ...CLICK_IDS].forEach((k) => {
      const v = params.get(k)
      if (v) found[k] = v
    })
    if (Object.keys(found).length) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found))
    }
  } catch {
    /* storage unavailable (private mode) — ignore */
  }
}

export function getAttribution(): Record<string, string> {
  const fromUrl = new URLSearchParams(window.location.search)
  let stored: Record<string, string> = {}
  try {
    stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    stored = {}
  }
  const out: Record<string, string> = {}
  ;[...UTM_KEYS, ...CLICK_IDS].forEach((k) => {
    const v = fromUrl.get(k) || stored[k]
    if (v) out[k] = v
  })
  return out
}

/** Lead contact data kept for the /obrigado/ WhatsApp message (this tab only). */
export const LEAD_STORAGE_KEY = 'v2b_lead'
export type StoredLead = { name: string; email: string; whatsapp: string }

export function storeLead(lead: StoredLead) {
  try {
    sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead))
  } catch {
    /* storage unavailable — the WhatsApp button keeps its default message */
  }
}

export function readLead(): StoredLead | null {
  try {
    const lead = JSON.parse(sessionStorage.getItem(LEAD_STORAGE_KEY) || 'null')
    return lead && typeof lead.name === 'string' ? lead : null
  } catch {
    return null
  }
}
