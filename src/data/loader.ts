import type { CountryMeta, Portfolio, TripFile } from '@/types/portfolio'

/**
 * Builds the portfolio from the folder tree:
 *
 *   src/data/countries/<country-folder>/country.json   → country metadata
 *   src/data/countries/<country-folder>/<slug>.json    → one trip (slug = file name)
 *
 * Files are discovered by Vite at build time: adding a trip = adding a file.
 */
const countryFiles = import.meta.glob<CountryMeta>('./countries/*/country.json', {
  eager: true,
  import: 'default',
})

const tripFiles = import.meta.glob<TripFile>(['./countries/*/*.json', '!./countries/*/country.json'], {
  eager: true,
  import: 'default',
})

/** './countries/japan/kyoto.json' → { folder: 'japan', file: 'kyoto' } */
function parsePath(filePath: string): { folder: string; file: string } {
  const [, folder = '', fileName = ''] = filePath.match(/\.\/countries\/([^/]+)\/([^/]+)\.json$/) ?? []
  return { folder, file: fileName }
}

function warn(message: string): void {
  if (import.meta.env.DEV) console.warn(`[portfolio] ${message}`)
}

export function loadPortfolio(): Portfolio {
  const portfolio: Portfolio = { countries: {} }
  const mapNameByFolder = new Map<string, string>()

  for (const [filePath, meta] of Object.entries(countryFiles)) {
    const { folder } = parsePath(filePath)
    if (!meta.mapName) {
      warn(`missing "mapName" in ${filePath}`)
      continue
    }
    mapNameByFolder.set(folder, meta.mapName)
    portfolio.countries[meta.mapName] = { label: meta.label, trips: [] }
  }

  for (const [filePath, trip] of Object.entries(tripFiles)) {
    const { folder, file } = parsePath(filePath)
    const mapName = mapNameByFolder.get(folder)
    if (!mapName) {
      warn(`folder "${folder}" has no country.json — ${filePath} skipped`)
      continue
    }
    portfolio.countries[mapName]!.trips.push({ ...trip, slug: file })
  }

  return portfolio
}
