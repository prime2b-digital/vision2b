/**
 * Single animation engine for the landing page (one bundled copy of GSAP).
 * Everything is scroll-driven (scrub) so it moves forward and backward with the page.
 *
 *  data-scroll="title|text|card|image|drift" (+ data-scroll-index) -> scrollReveal() presets
 *  data-deco="cube|key|float|brain|saturn|saturn-tilt|tubelet|photo|cursor|bounce" -> decorative assets:
 *      outer = scroll motion, [data-deco-mouse] = pointer parallax, [data-deco-enter] = entrance,
 *      innermost child = idle loop (never two tweens on one node)
 *  .btn                                             -> CTA glow pulse + arrow nudge
 *  .marquee-track                                   -> infinite photo carousel
 *  .text-reveal                                     -> letter-by-letter scroll reveal
 *  .tilt-3d                                         -> 3D tilt image
 *  #finale-track                                    -> cinematic sticky finale
 *  #journey                                         -> Three.js key (lazy loaded) + .journey-card reveal
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)
// Mobile: ignore the address-bar resize (avoids jumps) and batch callbacks.
ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true })

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Section (or finale track) an element belongs to — the range for "across the section" motion. */
const sectionOf = (el: Element) =>
  (el.closest('#finale-track') ?? el.closest('section') ?? el.parentElement ?? el) as HTMLElement

const REVEAL = { start: 'top 85%', end: 'top 45%' }

/**
 * Composite moving elements on their own layer only while their trigger is active,
 * so transforms never repaint (and we don't keep hundreds of idle layers).
 */
const layer = (targets: Element | Element[]) => (self: ScrollTrigger) => {
  const list = Array.isArray(targets) ? targets : [targets]
  list.forEach((t) => ((t as HTMLElement).style.willChange = self.isActive ? 'transform' : ''))
}

/* ----------------------------------------------------------------------
   Idle loops: paused while their section is off-screen
   ---------------------------------------------------------------------- */
function idle(tween: gsap.core.Animation, el: Element, targets: Element[] = []) {
  // Fixed header: always visible, a ScrollTrigger range makes no sense there.
  if (el.closest('header')) return tween
  tween.pause()
  const promote = layer(targets)
  ScrollTrigger.create({
    trigger: sectionOf(el),
    // Extra margin: decorative assets overhang (and are moved past) their section edges.
    start: 'top bottom+=300',
    end: 'bottom top-=300',
    onToggle: (self) => {
      tween.paused(!self.isActive)
      promote(self)
    },
  })
  return tween
}

/** Scroll-linked tween across the whole section the element lives in. */
function acrossSection(el: Element, from: gsap.TweenVars, to: gsap.TweenVars, scrub: number | boolean = 1) {
  return gsap.fromTo(el, from, {
    ...to,
    ease: 'none',
    scrollTrigger: {
      trigger: sectionOf(el),
      start: 'top bottom',
      end: 'bottom top',
      scrub,
      invalidateOnRefresh: true,
      onToggle: layer(el),
    },
  })
}

/* ----------------------------------------------------------------------
   1. Scroll reveals
   ---------------------------------------------------------------------- */
function revealTitle(el: HTMLElement) {
  // Gradient headings use background-clip:text on the parent; once the text lives in
  // transformed line boxes the gradient has to be painted by each line instead.
  // Lines are full-width blocks, so the 90deg gradient spans exactly the same width.
  const bg = getComputedStyle(el).backgroundImage
  const hasBg = !!bg && bg !== 'none'
  if (hasBg) gsap.set(el, { backgroundImage: 'none' })
  SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      if (hasBg) self.lines.forEach((l) => ((l as HTMLElement).style.backgroundImage = bg))
      return gsap.from(self.lines, {
        yPercent: 115,
        stagger: 0.08,
        ease: 'power1.out',
        scrollTrigger: { trigger: el, ...REVEAL, scrub: 0.6, onToggle: layer(self.lines) },
      })
    },
  })
}

export function scrollReveal(el: HTMLElement, preset: string, f: number) {
  const index = Number(el.dataset.scrollIndex || 0)
  switch (preset) {
    case 'title':
      revealTitle(el)
      break
    case 'text':
      gsap.fromTo(
        el,
        { y: 40 * f, scale: 0.96, opacity: 0.6 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'power1.out',
          scrollTrigger: { trigger: el, ...REVEAL, scrub: 0.6, onToggle: layer(el) },
        },
      )
      break
    case 'card': {
      // Stagger by index inside the same scroll range: later cards start later, all land together.
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 50%', scrub: 0.8, onToggle: layer(el) },
      })
      tl.fromTo(
        el,
        { y: 60 * f, rotateX: 12, opacity: 0.6, transformPerspective: 800, transformOrigin: '50% 100%' },
        { y: 0, rotateX: 0, opacity: 1, ease: 'power2.out', duration: 1 },
        index * 0.15,
      )
      break
    }
    case 'image':
      acrossSection(el, { yPercent: -8 * f }, { yPercent: 8 * f })
      break
  }
}

/* ----------------------------------------------------------------------
   2. Decorative assets (outer = scroll, middle = mouse, entrance, inner = idle)
   ---------------------------------------------------------------------- */
/** One-shot entrance when the asset reaches 85% of the viewport (Deco `enter` wrapper). */
function entrance(wrap: HTMLElement, el: HTMLElement, f: number) {
  gsap.from(wrap, {
    opacity: 0,
    scale: 0.6,
    y: 80 * f,
    rotation: Number(wrap.dataset.decoEnter) || 0,
    duration: 1.2,
    ease: 'back.out(1.6)',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  })
}

function decorations(root: HTMLElement, f: number) {
  root.querySelectorAll<HTMLElement>('[data-deco]').forEach((el) => {
    const middle = el.querySelector<HTMLElement>(':scope > [data-deco-mouse]')
    const enter = (middle ?? el).querySelector<HTMLElement>(':scope > [data-deco-enter]')
    if (enter) entrance(enter, el, f)
    const inner = (enter ?? middle ?? el).firstElementChild as HTMLElement | null
    if (!inner) return
    const sign = el.dataset.decoDir === 'negative' ? -1 : 1
    const loop = (vars: gsap.TweenVars) =>
      idle(gsap.to(inner, { repeat: -1, yoyo: true, ease: 'sine.inOut', ...vars }), el, [inner])

    switch (el.dataset.deco) {
      case 'cube':
        idle(gsap.to(inner, { rotation: 360, duration: 12, ease: 'none', repeat: -1 }), el, [inner])
        acrossSection(el, { rotation: 0, scale: 0.9 }, { rotation: 180, scale: 1.1 })
        break
      case 'key':
        gsap.set(inner, { y: -25 * f, rotation: -12 })
        loop({ y: 25 * f, rotation: 12, duration: 4 })
        acrossSection(el, { rotation: -20, y: 80 * f }, { rotation: 15, y: -80 * f })
        break
      // Idle-only assets (no scroll motion)
      case 'float': // tube, chave3: y ±15px, 3s per cycle
        gsap.set(inner, { y: -15 })
        loop({ y: 15, duration: 1.5 })
        break
      // Scroll motion across the section (+ idle) — mouse motion is added by pointerParallax()
      case 'brain':
        gsap.set(inner, { y: -12, rotation: -6 })
        loop({ y: 12, rotation: 6, duration: 4 })
        acrossSection(el, { y: 100 * f, rotation: -10 }, { y: -100 * f, rotation: 10 })
        break
      case 'saturn-tilt': {
        // Ativações (next to "Presença…"): stronger scroll motion. The range is centred on Saturn itself
        // (y = 0 when it is mid-screen), so it still crosses the section boundary while visible.
        gsap.set(inner, { y: -18, rotation: -4 })
        loop({ y: 18, rotation: 4, duration: 6 })
        gsap.fromTo(
          el,
          { y: 100 * f, rotation: -10 },
          {
            y: -100 * f,
            rotation: 10,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1, onToggle: layer(el) },
          },
        )
        break
      }
      case 'saturn':
        gsap.set(inner, { y: -18, rotation: -4 })
        loop({ y: 18, rotation: 4, duration: 6 })
        acrossSection(el, { y: 40 * f }, { y: -40 * f })
        break
      case 'tubelet':
        acrossSection(el, { y: 60 * f, rotation: -10 }, { y: -60 * f, rotation: 10 })
        break
      case 'photo':
        acrossSection(el, { y: 200 * f * sign, rotation: -10 * sign }, { y: -200 * f * sign, rotation: 10 * sign })
        break
      case 'bounce':
        loop({ y: 10, duration: 1.2 })
        break
      case 'cursor':
        cursor(el, inner, f)
        break
    }
  })
}

/**
 * Light pointer parallax on the middle wrapper of decorative assets ([data-deco-mouse]):
 * one shared pointermove listener, max ±12px / ±2deg from the viewport centre.
 * Fine pointers with hover only (see initAnimations).
 */
function pointerParallax(root: HTMLElement): () => void {
  const movers = [...root.querySelectorAll<HTMLElement>('[data-deco-mouse]')].map((el) => {
    const o = { duration: 0.8, ease: 'power3.out' }
    return { x: gsap.quickTo(el, 'x', o), y: gsap.quickTo(el, 'y', o), r: gsap.quickTo(el, 'rotation', o) }
  })
  if (!movers.length) return () => {}
  const onMove = (e: PointerEvent) => {
    const nx = gsap.utils.clamp(-1, 1, (e.clientX - innerWidth / 2) / (innerWidth / 2))
    const ny = gsap.utils.clamp(-1, 1, (e.clientY - innerHeight / 2) / (innerHeight / 2))
    movers.forEach((m) => {
      m.x(nx * 12)
      m.y(ny * 12)
      m.r(nx * 2)
    })
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  return () => window.removeEventListener('pointermove', onMove)
}

/**
 * Cursor arrow (images/mouse.png) pointing at the nearest CTA / pill: its tip sits on the target's
 * vertical centre line, 12px right of its right edge. With the scroll it approaches horizontally
 * from 160px further right (only x changes; scrub 1, both directions), then "clicks" once per
 * arrival. Measured from the target's box on every refresh, so it follows the responsive layout.
 */
const CURSOR_TIP = { x: 0.16, y: 0.1 } // arrow tip inside the image box (fractions)
const CURSOR_GAP = 12 // px between the tip and the target

/** Layout box (document coordinates) ignoring every CSS transform: offsetLeft/Top up the offsetParent chain. */
function layoutBox(el: HTMLElement) {
  let left = 0
  let top = 0
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    left += n.offsetLeft
    top += n.offsetTop
  }
  return { left, top, w: el.offsetWidth, h: el.offsetHeight }
}

function cursor(el: HTMLElement, inner: HTMLElement, f: number) {
  const host = el.parentElement
  const targets = host ? [...host.querySelectorAll<HTMLElement>('.btn, .pill')] : []
  if (!targets.length) return
  // Layout boxes ignore transforms: the cursor's own x and the targets' scroll reveals (y/scale).
  const c0 = layoutBox(el)
  const target = targets.reduce((best, t) => {
    const d = (r: ReturnType<typeof layoutBox>) => Math.hypot(r.left + r.w / 2 - c0.left, r.top + r.h / 2 - c0.top)
    return d(layoutBox(t)) < d(layoutBox(best)) ? t : best
  })

  const start = { x: 160 * f } // horizontal offset of the starting spot from the final one
  // Final offset (x, y) of the outer element so the tip lands right of the target, on its centre line.
  let end = { x: 0, y: 0 }
  const measure = () => {
    const c = layoutBox(el)
    const t = layoutBox(target)
    const tipX = t.left + t.w + CURSOR_GAP
    const tipY = t.top + t.h / 2
    let x = tipX - (c.left + c.w * CURSOR_TIP.x)
    const y = tipY - (c.top + c.h * CURSOR_TIP.y)
    // Keep the whole cursor on screen: the final spot first, then shorten the horizontal approach
    const room = document.documentElement.clientWidth - 4 - (c.left + c.w)
    x = Math.min(x, room)
    start.x = gsap.utils.clamp(0, 160 * f, room - x)
    end = { x, y }
  }
  measure()

  const click = gsap
    .timeline({ paused: true })
    .to(inner, { scale: 0.88, duration: 0.15, ease: 'power1.out' })
    .to(inner, { scale: 1, duration: 0.15, ease: 'power1.in' })
  let arrived = false
  gsap.fromTo(
    el,
    { x: () => end.x + start.x, y: () => end.y },
    {
      x: () => end.x,
      y: () => end.y,
      ease: 'none',
      immediateRender: true,
      scrollTrigger: {
        // Scroll positions from the target's layout box (its reveal offset would delay the range):
        // start when it enters the viewport, end when its centre reaches the middle of the screen.
        start: () => layoutBox(target).top - innerHeight,
        end: () => {
          const t = layoutBox(target)
          return t.top + t.h / 2 - innerHeight / 2
        },
        scrub: 1,
        invalidateOnRefresh: true,
        onRefreshInit: measure,
        onToggle: layer(el),
      },
      onUpdate() {
        const p = this.progress()
        if (p >= 0.99 && !arrived) {
          arrived = true
          click.restart()
        } else if (p < 0.9) arrived = false
      },
    },
  )
}

/** CSS keyframe loops (chave.png swing, vision.webp spin) run only while their section is on screen. */
function cssLoops(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.anim-key-swing, .anim-spin-slow').forEach((el) => {
    el.style.animationPlayState = 'paused'
    ScrollTrigger.create({
      trigger: sectionOf(el),
      start: 'top bottom+=300',
      end: 'bottom top-=300',
      onToggle: (self) => (el.style.animationPlayState = self.isActive ? 'running' : 'paused'),
    })
  })
}

/* ----------------------------------------------------------------------
   3. CTA buttons: glow pulse + arrow nudge (hover keeps the 45° rotation on .btn-icon)
   ---------------------------------------------------------------------- */
function ctaButtons(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.btn').forEach((btn) => {
    // Glow pulse 16px → 28px: .btn keeps its 16px shadow and .btn-glow (a 28px shadow)
    // fades in on top — same look as tweening box-shadow, but composited (no repaint per frame).
    const glow = btn.querySelector('.btn-glow')
    if (glow) idle(gsap.to(glow, { opacity: 1, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true }), btn)
    const arrow = btn.querySelector('.btn-icon > *')
    if (arrow) idle(gsap.to(arrow, { x: 3, y: -3, duration: 0.8, ease: 'sine.inOut', repeat: -1, yoyo: true }), btn, [arrow])
  })
}

/* ----------------------------------------------------------------------
   4. Photo carousel: GSAP loop, slowed down while scrolling, paused off-screen
   ---------------------------------------------------------------------- */
function carousel(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.marquee-track').forEach((track) => {
    const slides = track.children.length / 2 // the list is rendered twice
    track.style.willChange = 'transform'
    const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: slides * 7, repeat: -1 })
    loop.pause()
    const restore = gsap.delayedCall(0.25, () => {
      gsap.to(loop, { timeScale: 1, duration: 0.6, overwrite: true })
    })
    restore.pause()
    ScrollTrigger.create({
      trigger: track,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => loop.paused(!self.isActive),
      onUpdate: (self) => {
        const ts = gsap.utils.clamp(0.35, 1, 1 - Math.abs(self.getVelocity()) / 4000)
        gsap.to(loop, { timeScale: ts, duration: 0.25, overwrite: true })
        restore.restart(true)
      },
    })
  })
}

/* ----------------------------------------------------------------------
   Existing scroll effects (retuned scrub)
   ---------------------------------------------------------------------- */
function textScrub(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.text-reveal').forEach((el) => {
    const split = SplitText.create(el, { type: 'words,chars' })
    gsap.from(split.chars, {
      opacity: 0.2,
      stagger: 0.15,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: '+=400', scrub: 0.6 },
    })
  })
}

function tilt3d(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.tilt-3d').forEach((el) => {
    gsap.fromTo(
      el,
      { rotateX: 45, scale: 0.88, opacity: 0.5 },
      {
        rotateX: 0,
        scale: 1,
        opacity: 1,
        ease: 'power1.out',
        scrollTrigger: {
          trigger: el.parentElement ?? el,
          start: 'top 85%',
          end: 'center 50%',
          scrub: 0.8,
          onToggle: layer(el),
        },
      },
    )
  })
}

function cinematicFinale(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('#finale-track')
  if (!track) return
  const bg = track.querySelector('.finale-emblem')
  const text = track.querySelector('.finale-title')
  const key = track.querySelector('.finale-key')
  if (!bg || !text || !key) return

  gsap.set(bg, { scale: 0.4, rotation: -45, opacity: 0, filter: 'blur(0px)', transformOrigin: 'center center' })
  gsap.set(text, { autoAlpha: 0 })
  gsap.set(key, { x: '-100vw', rotation: -25, autoAlpha: 0 })

  gsap
    .timeline({
      scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true },
    })
    .to(bg, { opacity: 1, scale: 1, rotation: 0, filter: 'blur(8px)', ease: 'power2.out', duration: 3 }, 0)
    .to(text, { autoAlpha: 1, ease: 'power2.out', duration: 1.2 }, 2.8)
    .to(key, { x: 0, rotation: 0, autoAlpha: 1, ease: 'power2.out', duration: 2.2 }, 3.8)
    .to({}, { duration: 1 })
}

function cardSteps(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('.journey-card').forEach((card) => {
    gsap.to(card, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      ease: 'power2.out',
      scrollTrigger: { trigger: card, start: 'top 88%', end: 'top 50%', scrub: 1.2 },
    })
  })
}

/** Loads Three.js only when the visitor gets close to the key section. */
function lazyKeyScene(root: HTMLElement): () => void {
  const section = root.querySelector<HTMLElement>('#journey')
  const canvasHost = root.querySelector<HTMLElement>('#key-canvas')
  if (!section || !canvasHost) return () => {}
  let dispose: (() => void) | undefined
  let cancelled = false
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      import('../three/keyScene').then(({ mountKeyScene }) => {
        if (!cancelled) dispose = mountKeyScene(canvasHost)
      })
    },
    { rootMargin: '1200px 0px' },
  )
  io.observe(section)
  return () => {
    cancelled = true
    io.disconnect()
    dispose?.()
  }
}

export function initAnimations(root: HTMLElement): () => void {
  // The 3D key is static (it only moves when the visitor drags it), so it loads in every mode.
  const disposeKey = lazyKeyScene(root)
  if (prefersReducedMotion()) {
    // Final state, no scroll animations and no loops.
    root.querySelectorAll<HTMLElement>('.journey-card').forEach((el) => {
      el.style.opacity = '1'
      el.style.filter = 'none'
      el.style.transform = 'none'
    })
    return disposeKey
  }

  let mm: gsap.MatchMedia | undefined
  const ctx = gsap.context(() => {
    mm = gsap.matchMedia()
    mm.add({ isMobile: '(max-width: 767px)', isDesktop: '(min-width: 768px)' }, (c) => {
      const { isMobile } = c.conditions as { isMobile: boolean }
      const f = isMobile ? 0.5 : 1 // mobile: half the distances

      root.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => scrollReveal(el, el.dataset.scroll!, f))
      decorations(root, f)
      cssLoops(root)
      ctaButtons(root)
      carousel(root)
      textScrub(root)
      tilt3d(root)
      cinematicFinale(root)
      cardSteps(root)
    })
    // Pointer parallax: devices with a real hover pointer only
    mm.add('(hover: hover) and (pointer: fine)', () => pointerParallax(root))
  }, root)
  // Recalculate positions once, after fonts and images have settled.
  let alive = true
  const loaded = new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve()
    else window.addEventListener('load', () => resolve(), { once: true })
  })
  Promise.all([loaded, document.fonts?.ready]).then(() => alive && ScrollTrigger.refresh())

  return () => {
    alive = false
    disposeKey()
    mm?.revert()
    ctx.revert()
  }
}
