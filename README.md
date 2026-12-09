# Vision 2B 2027 — Landing Page

Event site for **Vision 2B 2027** — React + Tailwind CSS + GSAP + Three.js, hosted on Netlify.

| Route | What it is |
|---|---|
| `/` | Intro video (desktop, 3s, skippable) on top of the landing page — same URL |
| `/obrigado/` | Thank-you page after the lead form |
| `/api/lead` | Serverless function → Make webhook + optional e-mail |
| `/vision-2027/` | 301 → `/` (keeps UTMs/gclid) |

## 1. Run locally

```bash
npm install
npm run dev      # http://localhost:5173/
```

All media is already included and optimized:
- `assets-src/` — original files (117), organized in `photos/`, `images/`, `icons/`, `brand/`, `video/`, `models/`
- `public/media/` — optimized versions used by the site (≈ 17 MB in total; each visitor downloads only what is on screen)

`npm run assets` is only needed when you add or replace a file in `assets-src/` (same name → run it → done).

## 2. Deploy (Netlify)

1. Push to GitHub and import in Netlify (build and publish settings are in `netlify.toml`).
2. Environment variables:
   - Smart Sales CRM API key: in `netlify/lib/smartSales.mts` (`SMARTSALES_API_KEY` constant, server only) or the `SMARTSALES_API_KEY` env var, which takes precedence
   - `MAKE_WEBHOOK_URL` — Make webhook (generate a new URL in Make and disable the old one after go-live)
   - E-mail: `LEAD_EMAIL_TO=contato@vision2b.com.br`, `LEAD_EMAIL_FROM` and **either** SMTP
     (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) **or** `RESEND_API_KEY`
3. Test on the preview URL (submit the form, check Make and the e-mail).
4. Point `vision2b.com.br` to Netlify and enable HTTPS.

## 3. Leads

- The function posts to Make as form-urlencoded with the keys the current scenario already uses:
  `Nome`, `Email`, `WhatsApp`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`,
  `form_id`, `form_name`. Extra fields at the end: `gclid`, `fbclid`, `page_url`, `referrer`,
  `cta_location`, `submitted_at` (use *Redetermine data structure* in Make to map them).
- Every submission is also e-mailed (HTML + text) to `LEAD_EMAIL_TO` with name, e-mail, WhatsApp,
  date, campaign origin (UTMs), clicked CTA and a "Chamar no WhatsApp" button; Reply-To = the lead.
  Template: `netlify/lib/leadEmail.mts`.
- Make and e-mail run in parallel: if one of them fails the lead is still accepted (and the failure is
  logged in Netlify → Functions → lead); the visitor only sees an error if both fail.
- Make is the lead database — keep a Sheets/CRM step in the scenario.
- Spam: honeypot + 2.5s minimum fill time.
- Floating WhatsApp button (all pages): `src/lib/contact.ts` → +55 17 99194-8331.
- Smart Sales CRM: every lead creates a lead + deal (`netlify/lib/smartSales.mts`), with UTMs, gclid and
  Google Ads ValueTrack params (`matchtype`, `adgroupid`, `creative`); extra data goes in `customFields`.
- `/obrigado/` "Fale com um vendedor" pre-fills the WhatsApp message with the name, e-mail and WhatsApp
  just sent (sessionStorage, same tab).
- dataLayer events: `lead_popup_open`, `generate_lead`, `cadastro_lead` (on successful sign-up; redirect waits for GTM, max 1.2s), `whatsapp_click` (`location`: `floating_button` or `obrigado`). `/obrigado/` is unchanged for GTM conversions.

## 4. Review before go-live

- Title/description/Open Graph were written from the page copy; JSON-LD `Event` + `FAQPage` included.

## 5. Performance

- Intro video: only the 3 seconds shown, downloaded during HTML parsing (before the app bundle runs);
  never downloaded on mobile/tablet.
- Three.js (≈ 160 kB gzip) loaded only near the 3D key section; render loop stops when hidden.
- WebP images (1920px) + 640px thumbnails, lazy-loaded; icons embedded in the bundle (0 requests).
- Infinite CSS animations pause off-screen; GTM loads after the page is interactive.
- Self-hosted fonts (latin subset), ~8 kB CSS gzip.
