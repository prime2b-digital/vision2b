/**
 * POST /api/lead — delivers to Smart Sales CRM, Make and e-mail in parallel
 *
 *  - Make webhook: form-urlencoded with the keys the current Make scenario
 *    already expects (Nome, Email, WhatsApp, utm_*, form_id, form_name),
 *    plus extra attribution fields at the end.
 *  - E-mail: formatted notification to LEAD_EMAIL_TO (contato@vision2b.com.br),
 *    via SMTP or Resend — see netlify/lib/leadEmail.mts.
 *  - Smart Sales CRM: lead + deal via the external leads API — see
 *    netlify/lib/smartSales.mts (token in SMARTSALES_API_KEY).
 *  - Redirect to /obrigado/ is handled in the browser.
 *
 * The Make URL lives only in the MAKE_WEBHOOK_URL environment variable.
 */
import type { Config, Context } from '@netlify/functions'
import { sendLeadEmail } from '../lib/leadEmail.mts'
import { sendToSmartSales } from '../lib/smartSales.mts'

const FORM_ID = '5325eb8a'
const FORM_NAME = 'New Form'
const MIN_FILL_TIME_MS = 2500

type LeadBody = Record<string, unknown>

const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') return json(405, { ok: false })

  let body: LeadBody
  try {
    body = await req.json()
  } catch {
    return json(400, { ok: false, error: 'invalid_json' })
  }

  // Basic bot protection: honeypot + minimum time to fill the form.
  // Bots get a fake success so they do not retry.
  if (str(body.company_website) || Number(body.elapsed_ms ?? 0) < MIN_FILL_TIME_MS) {
    return json(200, { ok: true })
  }

  const name = str(body.name, 120)
  const email = str(body.email, 160)
  const whatsapp = str(body.whatsapp, 20)
  const phoneDigits = whatsapp.replace(/\D/g, '')
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phoneDigits.length < 10) {
    return json(422, { ok: false, error: 'invalid_fields' })
  }

  // Keys expected by the existing Make scenario — do not rename
  const fields: [string, string][] = [
    ['Nome', name],
    ['Email', email],
    ['WhatsApp', whatsapp],
    ['utm_source', str(body.utm_source)],
    ['utm_medium', str(body.utm_medium)],
    ['utm_campaign', str(body.utm_campaign)],
    ['utm_content', str(body.utm_content)],
    ['utm_term', str(body.utm_term)],
    ['form_id', FORM_ID],
    ['form_name', FORM_NAME],
    // New, optional fields (ignored by Make unless mapped)
    ['gclid', str(body.gclid)],
    ['fbclid', str(body.fbclid)],
    ['page_url', str(body.page_url, 500)],
    ['referrer', str(body.referrer, 500)],
    ['cta_location', str(body.cta_location, 60)],
    ['submitted_at', new Date().toISOString()],
  ]

  const tasks: Promise<unknown>[] = []

  const webhook = process.env.MAKE_WEBHOOK_URL
  tasks.push(
    webhook
      ? fetch(webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(fields).toString(),
        }).then((r) => {
          if (!r.ok) throw new Error(`make_${r.status}`)
        })
      : Promise.reject(new Error('MAKE_WEBHOOK_URL is not set')),
  )

  // E-mail to contato@vision2b.com.br (LEAD_EMAIL_TO)
  tasks.push(
    sendLeadEmail({
      name,
      email,
      whatsapp,
      utm: Object.fromEntries(fields.filter(([k]) => k.startsWith('utm_'))),
      ctaLocation: str(body.cta_location, 60),
      pageUrl: str(body.page_url, 500),
      referrer: str(body.referrer, 500),
      gclid: str(body.gclid),
      fbclid: str(body.fbclid),
      submittedAt: new Date(),
    }),
  )

  // Smart Sales CRM (SMARTSALES_API_KEY) — creates the lead + deal
  tasks.push(
    sendToSmartSales({
      name,
      email,
      phone: phoneDigits,
      utm: Object.fromEntries(fields.filter(([k]) => k.startsWith('utm_'))),
      gclid: str(body.gclid),
      matchType: str(body.matchtype, 10),
      adGroupId: str(body.adgroupid, 40),
      creative: str(body.creative, 40),
      customFields: {
        evento: 'Vision 2B 2027 (São José do Rio Preto/SP)',
        whatsapp: whatsapp,
        utm_content: str(body.utm_content),
        fbclid: str(body.fbclid),
        cta: str(body.cta_location, 60),
        pagina: str(body.page_url, 500),
        referrer: str(body.referrer, 500),
      },
    }),
  )

  const [make, mail, crm] = await Promise.allSettled(tasks)
  if (make.status === 'rejected') console.error('[lead] make failed:', make.reason)
  if (mail.status === 'rejected') console.error('[lead] e-mail failed:', mail.reason)
  if (crm.status === 'rejected') console.error('[lead] smart sales failed:', crm.reason)

  // The lead is accepted if at least one destination (CRM, Make or e-mail) received it,
  // so a temporary failure in one of them never loses a lead.
  const ok = (r: PromiseSettledResult<unknown>) => r.status === 'fulfilled'
  const delivered = ok(make) || ok(mail) || ok(crm)
  return delivered
    ? json(200, { ok: true, crm: ok(crm), make: ok(make), email: ok(mail) })
    : json(502, { ok: false, error: 'delivery_failed' })
}

export const config: Config = { path: '/api/lead' }
