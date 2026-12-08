Do a full performance, fluidity and quality review of this project before go-live.
Read CLAUDE.md first. The visual design, layout and all Portuguese copy must stay exactly as they are;
only change how things are built and loaded.

## 1. Measure first
- Run `npm run assets`, `npm run build` and `npm run preview`.
- Run Lighthouse (mobile and desktop) on http://localhost:4173/ and record LCP, CLS, INP/TBT,
  total JS (gzip) and number of requests. Repeat the measurements after each change and keep a short
  before/after table in docs/performance.md.

## 2. Loading
- Desktop: the intro poster must be the first paint and the intro video must start downloading during
  HTML parsing. Verify in the Network panel that nothing else blocks it (fonts, CSS, JS order).
- Mobile/tablet: confirm no request to video/intro.mp4 or intro-poster.webp.
- Check every image above the fold has the correct preload/fetchpriority and that below-the-fold images
  are lazy. Add width/height or aspect-ratio wherever missing (target CLS = 0).
- Check image weights in public/media: any file > 250 kB should be re-encoded (WebP/AVIF) or resized
  to the largest size actually rendered. Consider AVIF with WebP fallback for the largest backgrounds.
- Fonts: preload only the font file used by the hero heading; make sure no unused weights/subsets ship.
- Confirm Three.js stays in its own chunk and is requested only near #journey. Check models/key.glb
  size after optimization (target < 1.5 MB) and that the meshopt decoder works.

## 3. Fluidity (60 fps)
- Record a Performance profile while scrolling the whole page on a 4× CPU-throttled profile.
  Fix long tasks, layout thrashing and forced reflows.
- Animate only transform/opacity (and filter where it already exists). Check that no scroll animation
  triggers layout. Use will-change only on elements that are animating right now.
- Review backdrop-filter usage (header, glass cards, popup): if it causes jank on mobile,
  reduce blur radius or disable it on mobile only while keeping the same look.
- Make sure ScrollTrigger refreshes once after fonts/images load and does not refresh repeatedly.
- The 3D key: render loop must stop when hidden; cap pixel ratio on mobile; dispose on unmount.
- The infinite carousel: check it never stutters at the loop point and pauses off-screen.

## 4. Code quality
- `npm run typecheck` must pass with no errors; remove dead code, unused CSS classes and unused deps.
- Accessibility: popup focus trap, Esc, labels, aria; FAQ buttons; alt text for meaningful images;
  "Pular" button reachable by keyboard; color contrast of small text.
- SEO: title, description, Open Graph image (1200×630), canonical "/", JSON-LD Event + FAQPage valid
  (test in Google Rich Results). Add robots.txt and sitemap.xml with "/" only.
- Security: no secrets in front-end code; MAKE_WEBHOOK_URL only on the server; validate input in
  /api/lead; add a basic rate limit per IP if it is simple to do on Netlify.
- Add Netlify headers for long cache on /assets and /media and a Content-Security-Policy that
  allows only what the site uses (GTM, Google Maps embed, self).

## 5. Functional checks
- Lead form: required fields, WhatsApp mask (00) 00000-0000, UTMs from the URL reach the payload,
  success redirects to /obrigado/, error message on failure, dataLayer events fire once.
- /vision-2027/?utm_source=test → 301 → /?utm_source=test.
- Test on Chrome, Safari (iOS) and Firefox; mobile 390px, tablet 820px, desktop 1440px.

## Deliverable
Apply the fixes, keep the design identical, and finish with docs/performance.md containing the
before/after metrics and a list of what was changed and why.
