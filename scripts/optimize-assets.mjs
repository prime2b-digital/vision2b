#!/usr/bin/env node
/**
 * Optimizes every source file in /assets-src into /public/media.
 *
 *  photos/*.jpg|png  -> .webp (max 1920px) + -thumb.webp (640px)
 *  images/*.jpg|png  -> .webp (max 2400px)
 *  images/*.webp     -> re-encoded only when wider than 2400px
 *  icons/*.svg       -> copied (comments/metadata stripped)
 *  models/*.glb      -> meshopt geometry + WebP textures (gltf-transform)
 *  video/intro.mp4   -> last 3 seconds only, H.264, no audio, faststart
 *                       + poster (webp)
 *
 * Usage: npm run assets          (skips files that are already up to date)
 *        npm run assets:force    (rebuilds everything)
 * Checks the manifest and lists any missing source file.
 */
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdir, readFile, writeFile, copyFile, stat } from 'node:fs/promises'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const run = promisify(execFile)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'assets-src')
const OUT = join(root, 'public/media')
const FORCE = process.argv.includes('--force')
const { files } = JSON.parse(await readFile(join(root, 'scripts/assets-manifest.json'), 'utf8'))

const mtime = (p) => stat(p).then((s) => s.mtimeMs, () => 0)
const toWebp = (p) => p.replace(/\.(jpe?g|png)$/i, '.webp')
const outputOf = (p) => (p === 'video/intro.mp4' ? p : toWebp(p))

async function photo(src, rel) {
  const out = join(OUT, toWebp(rel))
  await sharp(src).rotate().resize({ width: 1920, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out)
  await sharp(src)
    .rotate()
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(out.replace(/\.webp$/, '-thumb.webp'))
}

// Max width per image = largest size it is displayed at (×2 for retina screens).
// Anything not listed is a full-width background (1920px).
const MAX_WIDTH = {
  'cubo-e1788277743855.png': 160,
  'mouse.png': 200,
  'matiz_satura_o_2_copiar_21.webp': 240,
  'matiz_satura_o_2_copiar_24.webp': 400,
  'matiz_satura_o_2_copiar_23.webp': 600,
  'matiz_satura_o_2_copiar_2.webp': 1400,
  'tubo.webp': 800,
  'saturno_1.webp': 1000,
  'quadrado3.webp': 1000,
  'quadrados_4.webp': 900,
  'chave.png': 1000,
  'chave3.webp': 1000,
  'chave2.webp': 1600,
  'icone-mask.png': 1400,
  'Icone_3.webp': 1400,
  'circle.webp': 1400,
  'vision.webp': 1800,
  'lock-glow.webp': 1600,
  'analise-e1788879787797.webp': 1400,
  'analise-mobile2-e1788882350337.webp': 900,
  'mobile-banner3.webp': 900,
  'fechadura.png': 1600,
  'fechadura-escada-e1788296415243.png': 1600,
}

async function image(src, rel) {
  const out = join(OUT, toWebp(rel))
  const name = rel.split('/').pop()
  const width = MAX_WIDTH[name] ?? 1920
  const encoded = await sharp(src)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, alphaQuality: 85, effort: 5 })
    .toBuffer()
  // Keep the original WebP if re-encoding would not make it smaller.
  if (extname(rel) === '.webp' && encoded.length >= (await stat(src)).size) return copyFile(src, out)
  await writeFile(out, encoded)
}

async function svg(src, rel) {
  const clean = (await readFile(src, 'utf8'))
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .trim()
  await writeFile(join(OUT, rel), clean)
}

async function model(src, rel) {
  const out = join(OUT, rel)
  try {
    const cli = join(root, 'node_modules/@gltf-transform/cli/bin/cli.js')
    await run(process.execPath, [cli, 'optimize', src, out, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '2048'])
  } catch (err) {
    console.warn(`\n! gltf-transform failed (${String(err.message).split('\n')[0]}) — copying the original model`)
    await copyFile(src, out)
  }
}

async function video(src, rel) {
  const ffmpeg = (await import('ffmpeg-static')).default
  const out = join(OUT, rel)
  // -sseof -3: read only the last 3 seconds (the part the intro shows)
  await run(ffmpeg, [
    '-y', '-sseof', '-3', '-i', src,
    '-an', '-vf', "scale='min(1920,iw)':-2",
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart', out,
  ])
  const posterJpg = out.replace(/\.mp4$/, '-poster.jpg')
  await run(ffmpeg, ['-y', '-i', out, '-frames:v', '1', '-q:v', '3', posterJpg])
  await sharp(posterJpg).webp({ quality: 72 }).toFile(posterJpg.replace(/\.jpg$/, '.webp'))
}

const missing = []
let built = 0
let cached = 0
for (const rel of files) {
  const src = join(SRC, rel)
  const srcTime = await mtime(src)
  if (!srcTime) {
    missing.push(rel)
    continue
  }
  const out = join(OUT, outputOf(rel))
  if (!FORCE && (await mtime(out)) >= srcTime) {
    cached++
    continue
  }
  await mkdir(dirname(out), { recursive: true })
  const folder = rel.split('/')[0]
  try {
    if (folder === 'photos') await photo(src, rel)
    else if (folder === 'icons') await svg(src, rel)
    else if (folder === 'models') await model(src, rel)
    else if (folder === 'video') await video(src, rel)
    else await image(src, rel)
    built++
    process.stdout.write(`\r${built} built  ${rel.padEnd(60)}`)
  } catch (err) {
    console.error(`\n✗ ${rel}: ${err.message}`)
    process.exitCode = 1
  }
}

console.log(`\n\n${built} built, ${cached} up to date, ${missing.length} missing (of ${files.length})`)
if (missing.length) {
  console.log('\nMissing source files in /assets-src:\n - ' + missing.join('\n - '))
  process.exitCode = 1
}
