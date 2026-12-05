import { loadPortfolio } from '@/data/loader'
import type { Photo, PhotoLayout, TripWithCountry } from '@/types/portfolio'

/**
 * Single access point to the portfolio data.
 * Components always go through these functions, never through the JSON files directly.
 */
const portfolio = loadPortfolio()

const tripsBySlug = new Map<string, TripWithCountry>()

for (const [countryKey, country] of Object.entries(portfolio.countries)) {
  for (const trip of country.trips) {
    if (import.meta.env.DEV && tripsBySlug.has(trip.slug)) {
      console.warn(`[portfolio] duplicate slug: "${trip.slug}"`)
    }
    tripsBySlug.set(trip.slug, {
      ...trip,
      countryKey,
      countryLabel: country.label ?? countryKey,
    })
  }
}

/** Keys (world-atlas names) of the countries that have at least one trip. */
export function getVisitedCountryKeys(): Set<string> {
  return new Set(
    Object.entries(portfolio.countries)
      .filter(([, country]) => country.trips.length > 0)
      .map(([key]) => key),
  )
}

export function getCountryLabel(countryKey: string): string {
  return portfolio.countries[countryKey]?.label ?? countryKey
}

export function getTripsByCountry(countryKey: string): TripWithCountry[] {
  return [...tripsBySlug.values()].filter((trip) => trip.countryKey === countryKey)
}

export function getTripBySlug(slug: string): TripWithCountry | undefined {
  return tripsBySlug.get(slug)
}

/** All trips grouped by country, sorted by country label. */
export function getTripsGroupedByCountry(): { countryKey: string; countryLabel: string; trips: TripWithCountry[] }[] {
  return Object.keys(portfolio.countries)
    .map((countryKey) => ({
      countryKey,
      countryLabel: getCountryLabel(countryKey),
      trips: getTripsByCountry(countryKey),
    }))
    .filter((group) => group.trips.length > 0)
    .sort((a, b) => a.countryLabel.localeCompare(b.countryLabel, 'en'))
}

const ABSOLUTE_URL = /^(https?:)?\/\//

/**
 * Resolves a photo path: absolute URLs are kept, relative paths get the site base prefix
 * and are URI-encoded (file names may contain spaces).
 */
export function resolveAssetUrl(path: string): string {
  if (ABSOLUTE_URL.test(path)) return path
  return `${import.meta.env.BASE_URL}${encodeURI(path.replace(/^\//, ''))}`
}

/** Effective layout: the one from the JSON, otherwise inferred from the image ratio. */
export function resolveLayout(photo: Photo): PhotoLayout {
  if (photo.layout) return photo.layout
  if (photo.width && photo.height && photo.height > photo.width) return 'tall'
  return 'wide'
}
