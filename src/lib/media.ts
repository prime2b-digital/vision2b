/**
 * Media paths. Source files live in /assets-src and are optimized by
 * `npm run assets` into /public/media with the same folder structure:
 *
 *   photos/  event photos  -> .webp (1920px) + -thumb.webp (640px)
 *   images/  backgrounds and decorative images -> .webp
 *   icons/   SVG icons (inlined at runtime by <SvgIcon>)
 *   brand/   logo
 *   video/   intro video (trimmed) + poster
 *   models/  3D key (.glb, compressed)
 *
 * Components always reference the source name (e.g. "photos/EMY06720.jpg");
 * this helper returns the optimized file. Keep the rules in sync with
 * scripts/optimize-assets.mjs.
 */
export type MediaVariant = 'full' | 'thumb'

export function media(path: string, variant: MediaVariant = 'full'): string {
  let out = path.replace(/\.(jpe?g|png)$/i, '.webp')
  if (variant === 'thumb' && out.startsWith('photos/')) out = out.replace(/\.webp$/, '-thumb.webp')
  return '/media/' + out
}

/** CSS url() value, ready to drop into a custom property. */
export const cssUrl = (path: string, variant?: MediaVariant) => `url("${media(path, variant)}")`
