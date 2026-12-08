/**
 * Lead notification e-mail.
 *
 * Provider is chosen by the environment variables that are set:
 *  1. SMTP (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS) — e.g. the mailbox
 *     contato@vision2b.com.br itself (Hostinger, Zoho, Google Workspace…)
 *  2. Resend API (RESEND_API_KEY) — if SMTP is not available
 *
 * Recipient: LEAD_EMAIL_TO (default contato@vision2b.com.br, comma-separated for more).
 * The lead's address is set as Reply-To, so "Reply" goes straight to the lead.
 */
import nodemailer from 'nodemailer'

export type Lead = {
  name: string
  email: string
  whatsapp: string
  utm: Record<string, string>
  ctaLocation: string
  pageUrl: string
  referrer: string
  gclid: string
  fbclid: string
  submittedAt: Date
}

const DEFAULT_TO = 'contato@vision2b.com.br'

// CTA ids used in the page -> readable section names for the e-mail
const CTA_LABELS: Record<string, string> = {
  header: 'Menu do topo',
  hero: 'Banner principal',
  'dois-dias': 'Seção "Durante dois dias"',
  publico: 'Seção "Público"',
  'conferencia-feira': 'Seção "Conferência e Feira"',
  feira: 'Seção "Feira de negócios"',
  patrocinio: 'Seção "Patrocínio"',
  categorias: 'Seção "Categorias"',
  ativacoes: 'Seção "Ativações"',
  formatos: 'Seção "Formatos de presença"',
  local: 'Seção "Local e data"',
  faq: 'FAQ',
}

const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function formatDate(d: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(d)
}

function buildMessage(lead: Lead) {
  const phoneDigits = lead.whatsapp.replace(/\D/g, '')
  const waLink = `https://wa.me/55${phoneDigits}`
  const origin = [lead.utm.utm_source, lead.utm.utm_medium, lead.utm.utm_campaign].filter(Boolean).join(' / ')

  const rows: [string, string, string?][] = [
    ['Nome', lead.name],
    ['E-mail', lead.email, `mailto:${lead.email}`],
    ['WhatsApp', lead.whatsapp, waLink],
    ['Data', formatDate(lead.submittedAt)],
    ['Origem', origin || 'Direto / não identificado'],
    ['utm_content', lead.utm.utm_content],
    ['utm_term', lead.utm.utm_term],
    ['Botão clicado', CTA_LABELS[lead.ctaLocation] ?? lead.ctaLocation],
    ['gclid', lead.gclid],
    ['fbclid', lead.fbclid],
    ['Página', lead.pageUrl],
    ['Referência', lead.referrer],
  ].filter(([, v]) => v) as [string, string, string?][]

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n')

  const htmlRows = rows
    .map(
      ([k, v, href]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#777;font-size:13px;white-space:nowrap;vertical-align:top">${esc(k)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #eee;color:#070707;font-size:15px;word-break:break-word">${
            href ? `<a href="${esc(href)}" style="color:#FF4001;text-decoration:none">${esc(v)}</a>` : esc(v)
          }</td>
        </tr>`,
    )
    .join('')

  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#f4f1ef;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden">
        <tr><td style="background:#070707;padding:20px 24px">
          <div style="color:#FF4001;font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:bold">Vision 2B 2027</div>
          <div style="color:#FFF9F6;font-size:20px;font-weight:bold;margin-top:4px">Novo cadastro no site</div>
        </td></tr>
        <tr><td style="padding:8px 10px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${htmlRows}</table>
        </td></tr>
        <tr><td style="padding:16px 24px 24px">
          <a href="${esc(waLink)}" style="display:inline-block;background:#25D366;color:#083017;font-weight:bold;font-size:14px;padding:12px 22px;border-radius:48px;text-decoration:none">Chamar no WhatsApp</a>
        </td></tr>
      </table>
      <div style="color:#999;font-size:11px;margin-top:12px">Enviado automaticamente pelo formulário de evento.vision2b.com.br</div>
    </td></tr>
  </table>
</body></html>`

  return { subject: `Novo cadastro Vision 2B 2027 — ${lead.name}`, text, html }
}

export async function sendLeadEmail(lead: Lead): Promise<void> {
  const to = process.env.LEAD_EMAIL_TO || DEFAULT_TO
  const { subject, text, html } = buildMessage(lead)

  if (process.env.SMTP_HOST) {
    const port = Number(process.env.SMTP_PORT || 465)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
    await transporter.sendMail({
      from: `"Site Vision 2B" <${process.env.LEAD_EMAIL_FROM || process.env.SMTP_USER}>`,
      to,
      replyTo: `"${lead.name.replace(/"/g, '')}" <${lead.email}>`,
      subject,
      text,
      html,
    })
    return
  }

  if (process.env.RESEND_API_KEY) {
    const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.LEAD_EMAIL_FROM || 'Site Vision 2B <onboarding@resend.dev>',
        to: to.split(',').map((s) => s.trim()),
        reply_to: lead.email,
        subject,
        text,
        html,
      }),
    })
    if (!res.ok) throw new Error(`resend_${res.status}: ${await res.text()}`)
    return
  }

  throw new Error('email_not_configured: set SMTP_* or RESEND_API_KEY')
}
