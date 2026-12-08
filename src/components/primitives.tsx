import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { cssUrl, media, type MediaVariant } from '../lib/media'

type Responsive<T> = { d: T; t?: T; m?: T }
const r = <T,>(v: T | Responsive<T> | undefined): Responsive<T> | undefined =>
  v === undefined ? undefined : typeof v === 'object' && v !== null && 'd' in (v as object) ? (v as Responsive<T>) : { d: v as T }

/**
 * Absolute background layer (image or gradient) with responsive
 * position/size values for desktop, tablet and mobile.
 * Backgrounds are always static: they never move with the scroll.
 */
export function BgLayer({
  img,
  pos = 'center center',
  size = 'cover',
  repeat = 'no-repeat',
  gradient,
  className = '',
}: {
  img?: string | Responsive<string>
  pos?: string | Responsive<string>
  size?: string | Responsive<string>
  repeat?: string
  gradient?: string | Responsive<string>
  className?: string
}) {
  const im = r(img)
  const p = r(pos)!
  const s = r(size)!
  const g = r(gradient)
  const url = (v?: string) => (v ? cssUrl(v) : 'none')
  const layer = (bg?: string, grad?: string) => [grad, bg !== undefined ? url(bg) : undefined].filter(Boolean).join(', ') || 'none'

  const dImg = layer(im?.d, g?.d)
  const tImg = layer(im?.t ?? im?.d, g?.t ?? g?.d)
  const mImg = layer(im?.m ?? im?.t ?? im?.d, g?.m ?? g?.t ?? g?.d)
  const style = {
    '--bg': dImg,
    '--bgt': tImg,
    '--bgm': mImg,
    '--pos': p.d,
    '--post': p.t ?? p.d,
    '--posm': p.m ?? p.t ?? p.d,
    '--size': s.d,
    '--sizet': s.t ?? s.d,
    '--sizem': s.m ?? s.t ?? s.d,
    backgroundRepeat: repeat,
  } as CSSProperties
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 [background-image:var(--bg)] [background-position:var(--pos)] [background-size:var(--size)] max-lg:[background-image:var(--bgt)] max-lg:[background-position:var(--post)] max-lg:[background-size:var(--sizet)] max-md:[background-image:var(--bgm)] max-md:[background-position:var(--posm)] max-md:[background-size:var(--sizem)] ${className}`}
      style={style}
    />
  )
}

/** Boxed content width (1280px). */
export function Boxed({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`relative mx-auto flex w-full max-w-(--container-boxed) gap-2 ${className}`}>{children}</div>
}

export function Img({
  src,
  alt = '',
  variant,
  className = '',
  eager = false,
  width,
  height,
  style,
  scrollPreset,
}: {
  src: string
  alt?: string
  variant?: MediaVariant
  className?: string
  eager?: boolean
  width?: number
  height?: number
  style?: CSSProperties
  /** scroll-synced preset (see scrollReveal in lib/animations) */
  scrollPreset?: 'image'
}) {
  return (
    <img
      data-scroll={scrollPreset}
      src={media(src, variant)}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  )
}

// Icons are embedded at build time (no extra requests, no icon "pop-in").
// Falls back to fetching /public/media/icons when a file is not in assets-src.
const BUNDLED_ICONS = import.meta.glob<string>('/assets-src/icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const cleanSvg = (txt: string) =>
  txt
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/(<svg[^>]*?)\s(width|height)="[^"]*"/g, '$1')
    .replace(/(<svg[^>]*?)\s(width|height)="[^"]*"/g, '$1')

const svgCache = new Map<string, Promise<string>>()
function loadSvg(path: string) {
  const bundled = BUNDLED_ICONS[`/assets-src/${path}`]
  if (bundled) return Promise.resolve(cleanSvg(bundled))
  let p = svgCache.get(path)
  if (!p) {
    p = fetch(media(path))
      .then((res) => (res.ok ? res.text() : ''))
      .then(cleanSvg)
      .catch(() => '')
    svgCache.set(path, p)
  }
  return p
}

/**
 * Inline SVG icon: the file is inlined so the icon color can be applied
 * as `fill` on the <svg> root.
 */
export function SvgIcon({
  src,
  size,
  color,
  className = '',
}: {
  src: string
  size?: number | string
  color?: string
  className?: string
}) {
  const [markup, setMarkup] = useState(() => {
    const bundled = BUNDLED_ICONS[`/assets-src/${src}`]
    return bundled ? cleanSvg(bundled) : ''
  })
  useEffect(() => {
    let alive = true
    loadSvg(src).then((m) => alive && setMarkup(m))
    return () => {
      alive = false
    }
  }, [src])
  const dim = typeof size === 'number' ? `${size}px` : size
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full ${className}`}
      style={{ width: dim, height: dim, fill: color }}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

/**
 * key         — finale key: scroll motion + idle float/swing
 * float       — idle float only (y ±15px, 3s)                         · tube, chave3
 * brain       — scroll y/rotate + idle float y ±12px, rotate ±6deg (4s)
 * saturn      — scroll y + idle float y ±18px, rotate ±4deg (6s)      · FAQ
 * saturn-tilt — same as saturn + scroll rotate ±4deg                  · Ativações (next to "Presença…")
 * tubelet     — scroll y ±60px + rotate ±10deg                        · small tube above the Feira cards
 */
export type DecoKind =
  | 'cube'
  | 'key'
  | 'float'
  | 'brain'
  | 'saturn'
  | 'saturn-tilt'
  | 'tubelet'
  | 'photo'
  | 'cursor'
  | 'bounce'

/**
 * Decorative asset wrapper (see lib/animations). Up to 3 nested layers, so tweens never
 * fight over `transform`:
 *   outer (this element) = scroll motion
 *   middle (`mouse` only)  = pointer parallax (±12px, ±2deg)
 *   entrance (`enter` only) = one-shot entrance (opacity/scale/y/rotate, back.out)
 *   inner (the child)     = idle loop
 */
export function Deco({
  kind,
  dir,
  mouse = false,
  enter,
  className = '',
  style,
  children,
}: {
  kind: DecoKind
  dir?: 'negative'
  mouse?: boolean
  /** One-shot entrance animation; the value is its starting rotation in degrees. */
  enter?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const content = enter !== undefined ? <div data-deco-enter={enter}>{children}</div> : children
  return (
    <div className={className} style={style} data-deco={kind} data-deco-dir={dir}>
      {mouse ? <div data-deco-mouse="">{content}</div> : content}
    </div>
  )
}

/** Props for scroll-synced reveals (see scrollReveal in lib/animations). */
export const scroll = (preset: 'title' | 'text' | 'card' | 'image', index?: number) => ({
  'data-scroll': preset,
  ...(index !== undefined ? { 'data-scroll-index': String(index) } : {}),
})

/** Icon card (icon on top, centered). */
export function IconBox({
  icon,
  title,
  text,
  iconColor = '#FF4001',
  titleColor = '#FFF9F6',
  textColor,
  className = '',
  iconSize = 40,
  iconSizeMobile,
  ...rest
}: {
  icon: string
  title: string
  text?: string
  iconColor?: string
  titleColor?: string
  textColor?: string
  className?: string
  iconSize?: number
  iconSizeMobile?: number
  [k: `data-${string}`]: string | undefined
}) {
  return (
    <div
      className={`relative flex flex-col items-center rounded-2xl text-center ${className}`}
      style={iconSizeMobile ? ({ '--ism': `${iconSizeMobile}px` } as CSSProperties) : undefined}
      {...rest}
    >
      <SvgIcon
        src={icon}
        color={iconColor}
        className={iconSizeMobile ? 'max-md:!h-(--ism) max-md:!w-(--ism)' : ''}
        size={iconSize}
      />
      <h3
        className="mt-4 font-display text-[20px] leading-[1.4] font-bold uppercase"
        style={{ color: titleColor }}
      >
        {title}
      </h3>
      {text && (
        <p className="mt-2" style={{ color: textColor }}>
          {text}
        </p>
      )}
    </div>
  )
}

/** Rotating cube badge (hero card + categories card). */
export function Cube({ className = '' }: { className?: string }) {
  return (
    <Deco kind="cube" className={`absolute -top-4 -right-4 h-[60px] w-[60px] ${className}`}>
      <Img src="images/cubo-e1788277743855.png" className="h-[60px] w-[60px] object-contain" width={60} height={60} />
    </Deco>
  )
}
