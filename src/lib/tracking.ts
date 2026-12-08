/**
 * Google Tag Manager + UTM persistence.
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

const GTM_ID = import.meta.env.VITE_GTM_ID ?? 'GTM-TMS8LDVJ'
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
export type UtmKey = (typeof UTM_KEYS)[number]
const CLICK_IDS = ['gclid', 'fbclid', 'wbraid', 'gbraid'] as const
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

export function initTracking() {
  captureAttribution()
  const trigger = () => injectGtm()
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
