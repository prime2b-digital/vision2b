/**
 * Smart Sales CRM — external leads API.
 * Docs: https://smartsales.oblig.com.br/documentacao-api
 *
 *   POST {SMARTSALES_API_URL}   (default https://smartsales.oblig.com.br/api/public/leads)
 *   Authorization: Bearer {SMARTSALES_API_KEY}   (ssapi_…, server-side only)
 *
 * Creates a lead + deal. A repeated e-mail/phone does not create a second deal
 * while the previous one is open (the response then has isDuplicate: true).
 */
const DEFAULT_URL = 'https://smartsales.oblig.com.br/api/public/leads'

/**
 * Smart Sales API key (ssapi_…). Paste it between the quotes.
 * This file runs only on the server (Netlify Function): the key never reaches
 * the browser. The SMARTSALES_API_KEY environment variable, if set, takes precedence.
 */
const SMARTSALES_API_KEY = 'ssapi_6cd0730a94296776a8ee862d09f6b50e834b34b800bb71b25f9ef68afa0de911'
const TIMEOUT_MS = 8000

export type SmartSalesLead = {
  name: string
  email: string
  phone: string
  utm: Record<string, string>
  gclid: string
  matchType: string
  adGroupId: string
  creative: string
  customFields: Record<string, string>
}

const orUndefined = (v: string | undefined) => (v ? v : undefined)

export async function sendToSmartSales(lead: SmartSalesLead) {
  const key = process.env.SMARTSALES_API_KEY || SMARTSALES_API_KEY
  if (!key) throw new Error('Smart Sales API key is not set (netlify/lib/smartSales.mts)')

  const body = {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: 'Cadastro na landing page Vision 2B 2027 (São José do Rio Preto/SP)',
    utmSource: orUndefined(lead.utm.utm_source),
    utmMedium: orUndefined(lead.utm.utm_medium),
    utmCampaign: orUndefined(lead.utm.utm_campaign),
    utmTerm: orUndefined(lead.utm.utm_term),
    gclid: orUndefined(lead.gclid),
    matchType: orUndefined(lead.matchType),
    adGroupId: orUndefined(lead.adGroupId),
    creative: orUndefined(lead.creative),
    // Empty values are dropped so the deal notes stay clean
    customFields: Object.fromEntries(Object.entries(lead.customFields).filter(([, v]) => v)),
  }

  const res = await fetch(process.env.SMARTSALES_API_URL || DEFAULT_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) {
    // 400 invalid data · 401 bad key · 403 integration off / origin not allowed · 429 rate limit
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    throw new Error(`smartsales_${res.status} ${detail}`)
  }
  return (await res.json().catch(() => ({}))) as { leadId?: string; dealId?: string; isDuplicate?: boolean }
}
