/** Layout of a photo in the editorial gallery. */
export type PhotoLayout = 'full' | 'wide' | 'tall' | 'half'

/** A photo as described in a trip file. */
export interface Photo {
  /** Path relative to `public/`, or an absolute URL. */
  src: string
  alt?: string
  /** Optional annotation displayed next to the photo. */
  text?: string
  layout?: PhotoLayout
  width?: number
  height?: number
}

export interface Trip {
  /** Unique identifier used in the `/trip/:slug` URL (= the trip JSON file name). */
  slug: string
  name: string
  date?: string
  description?: string
  cover: string
  photos: Photo[]
}

export interface Country {
  /** Displayed name; defaults to the country key. */
  label?: string
  trips: Trip[]
}

/** Contents of a `countries/<folder>/country.json` file. */
export interface CountryMeta {
  /** Country name EXACTLY as in world-atlas (e.g. "Japan"). */
  mapName: string
  label?: string
}

/** Contents of a trip file `countries/<folder>/<slug>.json`: the slug comes from the file name. */
export type TripFile = Omit<Trip, 'slug'>

/** In-memory portfolio. The keys of `countries` are world-atlas names. */
export interface Portfolio {
  countries: Record<string, Country>
}

/** A trip enriched with its country, for display. */
export interface TripWithCountry extends Trip {
  countryKey: string
  countryLabel: string
}

/** Contents of `src/data/about.json` (Info page). */
export interface About {
  name: string
  /** Path relative to `public/`, or an absolute URL. */
  photo: string
  photoWidth?: number
  photoHeight?: number
  paragraphs: string[]
}
