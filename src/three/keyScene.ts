/**
 * 3D key (models/key.glb) inside #journey — static pose, drag to rotate.
 *
 *  - three.js is code-split and only loaded near the section (see lib/animations)
 *  - the canvas is position:absolute over the cards area of #journey (behind the cards) and
 *    scrolls with the section like any other element
 *  - no hover / scroll / idle motion: only click-or-touch + drag rotates the key (light inertia);
 *    after release it holds the new orientation for 1.5s, then eases back to the default pose
 *  - entrance (once, when #journey reaches 70% of the viewport): scale ×0.6, y −1.2 rad and canvas
 *    opacity 0 → default pose, 1.4s power3.out; skipped with prefers-reduced-motion
 *  - render on demand: requestAnimationFrame runs only while something is moving
 *  - `?keyDebug` in the URL: overlay with the current pose values (also logged after each drag),
 *    and `window.keyPose({ rotation, position, scale })` to try values live from the console
 *  - legacy color management/light intensities keep the intended look
 *  - meshopt decoder enabled for the compressed model from `npm run assets`
 */
import {
  AmbientLight,
  Box3,
  ColorManagement,
  DirectionalLight,
  Group,
  LinearSRGBColorSpace,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import type { Mesh } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { gsap } from 'gsap'
import { media } from '../lib/media'

/* ---------------- Default pose (edit here — see ?keyDebug) ---------------- */
/** Euler rotation in radians (XYZ), as docs/reference/key-figma.png: ring on the left with its circuit face
 *  toward the camera, shaft rising ~27° to the right, teeth under the top-right end of the shaft. */
export const DEFAULT_ROTATION = { x: 2.942, y: 0.35, z: 2.793 }
/** Offset of the key centre from the canvas centre, as a fraction of the canvas width (x, + = right) / height
 *  (y, + = up); mobile = viewport ≤ 768px. Desktop: Figma box centre at 49% / 51% of #journey;
 *  mobile: centred behind the middle card. */
export const DEFAULT_POSITION = { desktop: { x: -0.01, y: -0.0075 }, mobile: { x: 0, y: -0.075 } }
/** Key size as a fraction of the canvas width (3D bounding box, so the drawn key is ~15% narrower);
 *  mobile = viewport ≤ 768px. Desktop ≈ 53% of the section (Figma), mobile ≈ 90% of the screen. */
export const DEFAULT_SCALE = { desktop: 0.62, mobile: 1.06 }

/* ---------------- Interaction tuning ---------------- */
const DRAG_SPEED = 0.01 // rad per pixel dragged
const INERTIA_DECAY = 0.85 // velocity multiplier per frame after a flick
const INERTIA_MAX = 0.05 // rad per frame: caps the flick so the inertia stays light (≤ ~16°)
const HOLD = 1.5 // s, the key keeps the new orientation before going back
const RETURN_DURATION = 1 // s, ease back to the default pose
const ENTRANCE = { scale: 0.6, rotationY: -1.2, duration: 1.4, ease: 'power3.out', start: 0.7 } // start: viewport fraction

const MODEL = 'models/key.glb'
const FOV = 35
const CAMERA_Z = 10

export function mountKeyScene(container: HTMLElement): () => void {
  // Linear workflow + legacy light intensities (×PI) to keep the original look.
  ColorManagement.enabled = false
  const LEGACY = Math.PI
  const isMobile = () => window.innerWidth <= 768
  const debug = new URLSearchParams(location.search).has('keyDebug')

  // Live copies of the pose constants (editable from the console in debug mode)
  const pose = {
    rotation: { ...DEFAULT_ROTATION },
    position: { desktop: { ...DEFAULT_POSITION.desktop }, mobile: { ...DEFAULT_POSITION.mobile } },
    scale: { ...DEFAULT_SCALE },
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100)
  camera.position.set(0, 0, CAMERA_Z)

  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile() ? 1.5 : 2))
  renderer.domElement.style.display = 'block'
  container.appendChild(renderer.domElement)

  scene.add(new AmbientLight(0xffffff, 1.4 * LEGACY))
  const keyLight = new DirectionalLight(0xff6600, 2.5 * LEGACY)
  keyLight.position.set(5, 5, 5)
  scene.add(keyLight)
  const fillLight = new DirectionalLight(0xffffff, 1.2 * LEGACY)
  fillLight.position.set(-5, -2, -3)
  scene.add(fillLight)

  let keyGroup: Group | null = null
  let baseWidth = 1 // model width (world units, scale 1) at the default pose
  let baseScale = 1 // scale of the default pose for the current canvas size

  // Entrance state, multiplied/added on top of the pose (identity once played or with reduced motion)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const intro = reduced ? { s: 1, ry: 0, o: 1 } : { s: ENTRANCE.scale, ry: ENTRANCE.rotationY, o: 0 }
  let entering: gsap.core.Tween | null = null
  renderer.domElement.style.opacity = String(intro.o)

  // Rotation = default pose + drag offset
  const drag = { x: 0, y: 0 }
  const velocity = { x: 0, y: 0 }
  let dragging = false
  let inertia = false
  let returning: gsap.core.Tween | null = null
  let hold: gsap.core.Tween | null = null
  let pointerId: number | null = null
  let last = { x: 0, y: 0 }

  /* ---------- pose / layout ---------- */
  const visibleSize = () => {
    const h = 2 * Math.tan(MathUtils.degToRad(FOV / 2)) * CAMERA_Z
    return { w: h * camera.aspect, h }
  }
  const measureBase = () => {
    if (!keyGroup) return
    keyGroup.scale.setScalar(1)
    keyGroup.rotation.set(pose.rotation.x, pose.rotation.y, pose.rotation.z)
    keyGroup.position.set(0, 0, 0)
    keyGroup.updateMatrixWorld(true)
    baseWidth = new Box3().setFromObject(keyGroup).getSize(new Vector3()).x || 1
  }
  const layout = () => {
    if (!keyGroup) return
    const v = visibleSize()
    const frac = isMobile() ? pose.scale.mobile : pose.scale.desktop
    baseScale = (frac * v.w) / baseWidth
    const pos = isMobile() ? pose.position.mobile : pose.position.desktop
    keyGroup.position.set(pos.x * v.w, pos.y * v.h, 0)
  }
  const render = () => {
    if (keyGroup) {
      keyGroup.scale.setScalar(baseScale * intro.s)
      keyGroup.rotation.set(pose.rotation.x + drag.x, pose.rotation.y + intro.ry + drag.y, pose.rotation.z)
    }
    renderer.domElement.style.opacity = String(intro.o)
    renderer.render(scene, camera)
    if (debug) showDebug()
  }

  /* ---------- render on demand ---------- */
  let rafId = 0
  let running = false
  const tick = () => {
    if (inertia) {
      drag.x += velocity.x
      drag.y += velocity.y
      velocity.x *= INERTIA_DECAY
      velocity.y *= INERTIA_DECAY
      if (Math.abs(velocity.x) < 1e-4 && Math.abs(velocity.y) < 1e-4) {
        inertia = false
        released()
      }
    }
    render()
    if (dragging || inertia || returning || entering) rafId = requestAnimationFrame(tick)
    else running = false // at rest: keep the last frame, stop the loop
  }
  const wake = () => {
    if (running) return
    running = true
    rafId = requestAnimationFrame(tick)
  }

  /** After a drag: hold the new orientation, then ease back to the default pose. */
  const released = () => {
    if (debug) logPose()
    hold?.kill()
    hold = gsap.delayedCall(HOLD, () => {
      hold = null
      returning = gsap.to(drag, {
        x: 0,
        y: 0,
        duration: RETURN_DURATION,
        ease: 'power2.out',
        onComplete: () => {
          returning = null
        },
      })
      wake()
    })
  }

  /* ---------- sizing ---------- */
  const resize = () => {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
    layout()
    render()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)

  /* ---------- pointer interaction (drag only) ---------- */
  const el = renderer.domElement
  const onMove = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pointerId) return
    const dx = e.clientX - last.x
    // Touch: only horizontal drags rotate (vertical swipes scroll the page, touch-action: pan-y)
    const dy = e.pointerType === 'touch' ? 0 : e.clientY - last.y
    last = { x: e.clientX, y: e.clientY }
    velocity.x = dy * DRAG_SPEED
    velocity.y = dx * DRAG_SPEED
    drag.x += velocity.x
    drag.y += velocity.y
    wake()
  }
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    dragging = true
    inertia = false
    hold?.kill()
    hold = null
    returning?.kill()
    returning = null
    pointerId = e.pointerId
    last = { x: e.clientX, y: e.clientY }
    velocity.x = velocity.y = 0
    el.setPointerCapture(e.pointerId)
    container.style.cursor = 'grabbing'
    wake()
  }
  const release = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pointerId) return
    dragging = false
    pointerId = null
    container.style.cursor = ''
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    // A short flick keeps a little inertia; the hold starts once it stops
    velocity.x = gsap.utils.clamp(-INERTIA_MAX, INERTIA_MAX, velocity.x * 0.5)
    velocity.y = gsap.utils.clamp(-INERTIA_MAX, INERTIA_MAX, velocity.y * 0.5)
    if (Math.abs(velocity.x) + Math.abs(velocity.y) > 0.005) inertia = true
    else released()
    wake()
  }
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointerup', release)
  el.addEventListener('pointercancel', release)

  /* ---------- ?keyDebug: pose read-out for fine-tuning ---------- */
  let overlay: HTMLPreElement | null = null
  const r3 = (n: number) => Math.round(n * 1000) / 1000
  const poseText = () =>
    [
      `DEFAULT_ROTATION = { x: ${r3(pose.rotation.x + drag.x)}, y: ${r3(pose.rotation.y + drag.y)}, z: ${r3(pose.rotation.z)} }`,
      `DEFAULT_POSITION = { desktop: { x: ${r3(pose.position.desktop.x)}, y: ${r3(pose.position.desktop.y)} }, mobile: { x: ${r3(pose.position.mobile.x)}, y: ${r3(pose.position.mobile.y)} } }`,
      `DEFAULT_SCALE = { desktop: ${r3(pose.scale.desktop)}, mobile: ${r3(pose.scale.mobile)} }`,
    ].join('\n')
  const showDebug = () => {
    if (overlay) overlay.textContent = poseText()
  }
  const logPose = () => console.info('[keyDebug]\n' + poseText())
  if (debug) {
    overlay = document.createElement('pre')
    overlay.style.cssText =
      'position:absolute;left:8px;top:8px;z-index:30;margin:0;padding:8px 10px;font:12px/1.4 monospace;color:#fff;background:rgba(0,0,0,.75);border-radius:6px;pointer-events:none;white-space:pre'
    container.appendChild(overlay)
    ;(window as unknown as { keyPose: unknown }).keyPose = (p: Partial<typeof pose>) => {
      Object.assign(pose.rotation, p.rotation)
      Object.assign(pose.position, p.position)
      Object.assign(pose.scale, p.scale)
      drag.x = drag.y = 0
      measureBase()
      layout()
      render()
      logPose()
    }
  }

  /* ---------- entrance ---------- */
  let inView = reduced
  const playEntrance = () => {
    if (!inView || !keyGroup || entering || intro.o === 1) return
    entering = gsap.to(intro, {
      s: 1,
      ry: 0,
      o: 1,
      duration: ENTRANCE.duration,
      ease: ENTRANCE.ease,
      onComplete: () => {
        entering = null
      },
    })
    wake()
  }
  const section = container.closest('section') ?? container
  const entranceIO = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      entranceIO.disconnect()
      inView = true
      playEntrance()
    },
    // the section's top edge reaching 70% of the viewport (or the section already above it)
    { rootMargin: `0px 0px -${(1 - ENTRANCE.start) * 100}% 0px` },
  )
  if (!reduced) entranceIO.observe(section)

  /* ---------- model ---------- */
  let disposed = false
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  loader.load(
    media(MODEL),
    (gltf) => {
      if (disposed) return
      const model = gltf.scene
      const center = new Box3().setFromObject(model).getCenter(new Vector3())
      model.position.sub(center)

      keyGroup = new Group()
      keyGroup.add(model)
      scene.add(keyGroup)
      measureBase()
      resize() // sets scale/position and renders the static frame
      playEntrance()
    },
    undefined,
    (err) => console.error('[keyScene] model failed to load', err),
  )

  return () => {
    disposed = true
    cancelAnimationFrame(rafId)
    returning?.kill()
    hold?.kill()
    entering?.kill()
    entranceIO.disconnect()
    ro.disconnect()
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerdown', onDown)
    el.removeEventListener('pointerup', release)
    el.removeEventListener('pointercancel', release)
    overlay?.remove()
    scene.traverse((obj) => {
      const mesh = obj as Mesh
      if (mesh.isMesh) {
        mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((m) => m.dispose())
      }
    })
    renderer.dispose()
    el.remove()
  }
}
