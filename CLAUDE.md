# Vision 2B 2027 — landing page

Single-page event site for Vision 2B 2027 (`vision2b.com.br`), built with
React 19 + Tailwind CSS v4 + GSAP 3 + Three.js, bundled by Vite and deployed on Netlify.

## Routes
- `/` — `index.html`: intro video overlay (desktop) + landing page, same URL
- `/obrigado/` — `obrigado/index.html`: thank-you page after the lead form (no framework bundle)
- `/api/lead` — `netlify/functions/lead.mts` (Smart Sales CRM + Make + e-mail)
- `/vision-2027/*` — 301 to `/` (old URL, query string preserved)

## Commands
- `npm run dev` — dev server (http://localhost:5173/)
- `npm run assets` — optimize `/assets-src` into `/public/media` (lists missing files)
- `npm run build` / `npm run preview` / `npm run typecheck`
- `netlify dev` — site + `/api/lead` locally

## Structure
- `index.html` — critical CSS + inline intro controller. It sets `html.intro-active` before first paint,
  starts the video download during HTML parsing, makes `#root` inert, and resolves `window.__introDone`
  when the video ends / is skipped / fails / 6s timeout. Desktop ≥1025px only; skipped with reduced motion.
- `src/App.tsx` — sections in page order; starts `initAnimations` after `window.__introDone`
- `src/sections/{Top,Middle,Bottom}.tsx` — page sections
- `src/components/primitives.tsx` — `BgLayer` (responsive background layer), `Boxed` (1280px), `Img`,
  `SvgIcon` (icons embedded at build time from `assets-src/icons`), `Deco` (decorative asset: scroll motion + idle loop), `scroll()` (scroll reveal attrs), `IconBox`, `Cube`
- `src/components/LeadModal.tsx` — lead popup + form (name, email, WhatsApp mask, hidden UTMs, honeypot)
- `src/components/WhatsAppFloat.tsx` — floating WhatsApp button (number in `src/lib/contact.ts`)
- `src/components/CtaButton.tsx` — "GARANTIR MINHA VAGA AGORA" (default / `bright`)
- `src/lib/animations.ts` — the only GSAP entry point (scroll reveals, decorative loops, CTA pulse, carousel, text reveal, 3D tilt,
  finale, journey cards, offscreen pausing, lazy Three.js)
- `src/three/keyScene.ts` — 3D key, code-split, renders on demand (`?keyDebug` shows/logs the pose)
- `src/lib/media.ts` — source path → optimized file (`photos/EMY06720.jpg` → `/media/photos/EMY06720.webp`)
- `src/lib/tracking.ts` — deferred GTM, dataLayer events, UTM persistence
- `netlify/functions/lead.mts` — `POST /api/lead`: Smart Sales CRM + Make webhook + e-mail in parallel
- `netlify/lib/smartSales.mts` — Smart Sales external leads API (`SMARTSALES_API_KEY`, server only)
- `netlify/lib/leadEmail.mts` — lead e-mail template and sender (SMTP or Resend)

## Assets
- Originals in `assets-src/{photos,images,icons,brand,video,models}` — the full list is `scripts/assets-manifest.json`.
- `npm run assets` writes optimized files to `public/media` (WebP, 640px photo thumbs, meshopt GLB,
  3-second intro video + poster). Commit both folders. Never hotlink external URLs for media.

## Conventions
- Code, comments and identifiers in English; user-facing copy in Portuguese (pt-BR), unchanged.
- Desktop-first: base classes = desktop, `max-lg:` = tablet (<1025px), `max-md:` = mobile (<768px).
- Reference media by source path through `media()`, `<Img>`, `<BgLayer>`, `<SvgIcon>`.
- Scroll-synced reveals (scrub, both directions): `{...scroll('title'|'text'|'card', index?)}`. Backgrounds (`<BgLayer>`) never move.
  Decorative assets: `<Deco kind="float" mouse? enter?>` — outer = scroll motion, middle (`mouse`) = pointer parallax ±12px
  (fine pointers only), `enter={deg}` = one-shot entrance at 85% of the viewport, child = idle loop; chave.png / vision.webp use CSS loops.
- 3D key: static pose constants at the top of `src/three/keyScene.ts` (DEFAULT_ROTATION/POSITION/SCALE; position and scale are fractions of the canvas); one-shot entrance when #journey reaches 70% of the viewport; drag only (no hover), holds 1.5s then eases back.
  The canvas is `position: absolute; inset: 0` over the whole #journey section (z-10, cards z-20) and scrolls with it;
  pose/size per breakpoint (desktop = Figma box, mobile = behind the middle card). No fade-ins from 0, no ad-hoc GSAP in components.
- The Make webhook URL lives only in `MAKE_WEBHOOK_URL`. Do not rename the keys sent to Make.
- Respect `prefers-reduced-motion`.

## Performance budget
- Main JS ≤ 135 kB gzip (React 19 + GSAP); Three.js only loaded near `#journey`.
- LCP < 2.5s on 4G mobile; desktop first paint = intro poster.
- No layout shift: images keep width/height or aspect-ratio.
- Idle loops are GSAP tweens paused off-screen (`idle()` in animations.ts); animate transform/opacity only.
