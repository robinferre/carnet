#!/usr/bin/env node
/**
 * Generates web-ready photos for a trip and (optionally) its trip JSON file.
 *
 *   npm run photos -- <originals-dir> <slug> [--trip <trip-json>] [--max 2400] [--quality 82]
 *
 * Example:
 *   npm run photos -- originals/scotland-2024 scotland-2024 --trip src/data/countries/united-kingdom/scotland-2024.json
 *
 * For every image in <originals-dir> (JPEG, PNG, HEIC…), writes public/photos/<slug>/<name>.jpg:
 *   - EXIF orientation applied to the pixels,
 *   - longest side resized to --max px (never enlarged),
 *   - JPEG at --quality, with ALL metadata stripped (no GPS location, no camera data).
 *
 * With --trip, the trip JSON is created or updated: photos are listed by capture date with
 * their real dimensions; existing name/date/description/cover and per-photo alt/text/layout are kept.
 *
 * macOS only: HEIC files are decoded with `sips`, capture dates are read with `mdls`.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { parseArgs } from 'node:util'
import sharp from 'sharp'

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.heic', '.heif', '.webp'])
const HEIF_EXTENSIONS = new Set(['.heic', '.heif'])

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    trip: { type: 'string' },
    max: { type: 'string', default: '2400' },
    quality: { type: 'string', default: '82' },
  },
})

const [originalsDir, slug] = positionals
if (!originalsDir || !slug) {
  console.error('usage: npm run photos -- <originals-dir> <slug> [--trip <trip-json>] [--max 2400] [--quality 82]')
  process.exit(1)
}

const maxSize = Number(options.max)
const quality = Number(options.quality)
const outputDir = join('public', 'photos', slug)

/** Capture date from Spotlight metadata ("" when unknown). */
function captureDate(file) {
  try {
    const value = execFileSync('mdls', ['-raw', '-name', 'kMDItemContentCreationDate', file], { encoding: 'utf8' })
    return value === '(null)' ? '' : value
  } catch {
    return ''
  }
}

/** sharp's prebuilt libvips cannot decode HEVC-based HEIC: convert those to a temporary JPEG first. */
function decodableSource(file, tempDir) {
  if (!HEIF_EXTENSIONS.has(extname(file).toLowerCase())) return file
  const converted = join(tempDir, `${basename(file, extname(file))}.jpg`)
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', 'best', file, '--out', converted], { stdio: 'ignore' })
  return converted
}

async function convert(file, tempDir) {
  const name = `${basename(file, extname(file))}.jpg`
  const info = await sharp(decodableSource(file, tempDir))
    .rotate() // apply EXIF orientation
    .resize({ width: maxSize, height: maxSize, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true }) // metadata is not copied unless explicitly requested
    .toFile(join(outputDir, name))
  return { file: name, width: info.width, height: info.height, size: info.size, taken: captureDate(file) }
}

/** Creates or updates the trip JSON, keeping any content already written by hand. */
function writeTrip(tripPath, photos) {
  const existing = existsSync(tripPath) ? JSON.parse(readFileSync(tripPath, 'utf8')) : {}
  const previousBySrc = new Map((existing.photos ?? []).map((photo) => [photo.src, photo]))

  const tripPhotos = photos.map((photo, index) => {
    const src = `photos/${slug}/${photo.file}`
    const previous = previousBySrc.get(src) ?? {}
    return {
      src,
      alt: previous.alt ?? `${existing.name ?? slug} — photo ${index + 1}`,
      ...(previous.text ? { text: previous.text } : {}),
      ...(previous.layout ? { layout: previous.layout } : {}),
      width: photo.width,
      height: photo.height,
    }
  })

  const firstLandscape = tripPhotos.find((photo) => photo.width > photo.height) ?? tripPhotos[0]
  const coverStillExists = tripPhotos.some((photo) => photo.src === existing.cover)
  const trip = {
    name: existing.name ?? slug,
    ...(existing.date ? { date: existing.date } : {}),
    ...(existing.description ? { description: existing.description } : {}),
    cover: coverStillExists ? existing.cover : firstLandscape.src,
    photos: tripPhotos,
  }
  writeFileSync(tripPath, `${JSON.stringify(trip, null, 2)}\n`)
}

const files = readdirSync(originalsDir)
  .filter((name) => IMAGE_EXTENSIONS.has(extname(name).toLowerCase()))
  .map((name) => join(originalsDir, name))

mkdirSync(outputDir, { recursive: true })
const tempDir = mkdtempSync(join(tmpdir(), 'web-photos-'))
try {
  const photos = []
  for (const file of files) {
    photos.push(await convert(file, tempDir))
    process.stderr.write(`✓ ${basename(file)}\n`)
  }
  photos.sort((a, b) => a.taken.localeCompare(b.taken) || a.file.localeCompare(b.file))

  if (options.trip) writeTrip(options.trip, photos)

  const totalMb = photos.reduce((sum, photo) => sum + photo.size, 0) / 1024 / 1024
  console.log(`${photos.length} photos → ${outputDir} (${totalMb.toFixed(1)} MB)${options.trip ? ` · ${options.trip}` : ''}`)
} finally {
  rmSync(tempDir, { recursive: true, force: true })
}
