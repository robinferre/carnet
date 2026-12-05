# CLAUDE.md — "Robin Ferré - Carnet"

## Project goal

Personal website of **Robin Ferré** showcasing travel photography. Site name: **"Robin Ferré - Carnet"** (defined in `src/config/site.ts`; "Carnet" is the brand name and stays as is). The main entry point is an **interactive world map**:

1. The home page shows the world map directly, **with no text above it**. Countries with at least one trip are highlighted.
2. Clicking a country opens a panel listing the **trip name(s)** for that country.
3. Clicking a trip name opens the **trip page**: photos are presented in a highly stylized editorial layout, with text next to each photo that has an annotation.
4. All photos are served by the front end (no back end): they must be **lazy loaded**, only when they approach the viewport.
5. The site must be **responsive**: desktop, tablet, mobile.
6. Minimal header: the brand **"Robin Ferré Carnet"** (links to the map) and a single **"Info"** tab, leading to a page with Robin's photo and a short introduction (`src/data/about.json`).

**Language: everything is in English** — UI text, content, code comments, logs and documentation.

## Tech stack

- **Vue 3** (Composition API, `<script setup lang="ts">`)
- **TypeScript** (strict mode)
- **Vite** (dev server + build)
- **Vue Router** with `createWebHashHistory` → works on any static host (GitHub Pages, Netlify, S3…) without server-side URL rewriting.
- Modular **D3** (`d3-geo`, `d3-selection`, `d3-zoom`, `d3-transition`) + **topojson-client** for the map.
- **world-atlas** (`countries-110m.json`) for country borders, bundled (no runtime CDN call) and loaded through a dynamic `import()` to keep the first render light.
- No CSS framework: native CSS with variables (design tokens) in `src/styles/`.
- **DM Sans** font loaded from Google Fonts in `index.html`.

## Commands

```bash
npm install        # install dependencies
npm run dev        # dev server (http://localhost:5173)
npm run build      # type-check (vue-tsc) + production build into dist/
npm run preview    # preview the production build
```

## Deployment — GitHub Pages

- `.github/workflows/deploy.yml` builds the site and publishes `dist/` on every push to `main` (also runnable manually from the Actions tab).
- Repository setting required once: *Settings › Pages › Source: **GitHub Actions***.
- Works from any URL (`https://<user>.github.io/<repo>/`) thanks to `base: './'` and hash routing — no extra config.
- Keep photos web-sized (~2400px, < 1 MB each): GitHub warns above 50 MB per file and caps Pages sites at 1 GB.

## Architecture

```
originals/                    # full-resolution photos, one folder per trip (git-ignored)
scripts/web-photos.mjs        # originals → web photos + trip JSON (npm run photos)
public/
  images/                     # site images (e.g. portrait.jpg for the Info page)
  photos/                     # local photos, one sub-folder per trip (photos/<slug>/...)
src/
  main.ts                     # app bootstrap
  App.vue                     # root layout (header, <RouterView>, footer)
  config/site.ts              # site name (SITE_NAME)
  router/index.ts             # routes: '/' (map), '/trip/:slug' (trip), '/info', 404
  types/portfolio.ts          # data model types (Country, Trip, Photo, About…)
  data/
    loader.ts                 # assembles the JSON files into a Portfolio object
    countries/<country>/      # ⭐ CONTENT SOURCE — country.json + one <slug>.json per trip
    about.json                # Info page content (name, photo, paragraphs)
  services/portfolio.ts       # trip data access (lookup by slug/country, URL resolution)
  services/about.ts           # Info page content access
  composables/
    useLazyLoad.ts            # shared IntersectionObserver for lazy loading
    useWorldMap.ts            # D3 map rendering (projection, hover, selection)
    useMapZoom.ts             # map zoom (wheel, pinch, double click, buttons)
    useLightbox.ts            # full-screen viewer state
  components/
    layout/                   # AppHeader, AppFooter
    map/                      # WorldMap, CountryPanel, TripIndex
    trip/                     # TripHero, PhotoGallery, GalleryItem, PhotoLightbox, TripFooterNav
    ui/                       # LazyImage (generic image component)
  views/                      # HomeView, TripView, InfoView, NotFoundView (one per route)
  styles/                     # tokens.css (variables), base.css (reset + typography)
```

### Code principles

- **Separation of concerns**: views orchestrate, components render, composables hold reusable logic, `services/` is the only layer that consumes data (via `data/loader.ts` and `data/about.json`).
- Components never read JSON directly: they go through `services/portfolio.ts` or `services/about.ts`.
- D3 code is isolated in `useWorldMap.ts` / `useMapZoom.ts`; `WorldMap.vue` only wires it to the DOM and emits events (`select`).
- Typed props and events (`defineProps<…>()`, `defineEmits<…>()`).
- Small single-responsibility components, no business logic in templates.
- Component-scoped styles; only tokens and base styles are global.

## Data model — `src/data/countries/`

Hierarchy: **country (folder) → trips (one JSON file per trip) → photos (link + optional text)**.

```
src/data/
  loader.ts                       # assembles the tree into a Portfolio object (import.meta.glob)
  countries/
    japan/                        # one folder per country (free name, kebab-case recommended)
      country.json                # country metadata — REQUIRED
      kyoto-autumn-2023.json      # one trip; file name = slug (URL /trip/kyoto-autumn-2023)
      hokkaido-winter-2025.json
```

Files are discovered automatically at build time by Vite (`import.meta.glob`, eager loading): **adding a trip = adding a file**, no registry to update.

### `country.json`

```jsonc
{
  "mapName": "Japan",   // EXACT country name in world-atlas — links the folder to the map
  "label": "Japan"      // displayed name (optional, defaults to mapName)
}
```

### `<slug>.json` (one trip)

```jsonc
{
  "name": "Kyoto in Autumn",                  // trip name shown on the map panel
  "date": "November 2023",                    // optional
  "description": "Introduction text.",        // optional
  "cover": "photos/kyoto-autumn-2023/cover.jpg", // cover image (hero + thumbnails)
  "photos": [
    {
      "src": "photos/kyoto-autumn-2023/01.jpg",  // path relative to public/ OR absolute URL
      "alt": "Torii at dusk",                    // alternative text (accessibility)
      "text": "Annotation shown next to the photo.", // optional
      "layout": "wide",                          // optional: full | wide | tall | half
      "width": 1600, "height": 1067              // optional but recommended (prevents layout shifts)
    }
  ]
}
```

Photo order in the array is display order. Trips within a country are listed in alphabetical order of their file names.

### Rules

- **`mapName`**: must match `properties.name` in `world-atlas/countries-110m.json` (e.g. `"France"`, `"Japan"`, `"United States of America"`, `"United Kingdom"`, `"Iceland"`, `"Morocco"`). An unknown name will not appear on the map (dev warning), but the trip remains reachable from the trip list.
- **Slug** = trip file name, kebab-case, **unique across all countries** (dev warning on duplicates). Do not add a `slug` field to the file.
- A folder without `country.json` is ignored (dev warning).
- **`src` / `cover`**: a relative path (e.g. `photos/...`) is resolved from `public/`; an `http(s)://` URL is used as is. Convention: `public/photos/<slug>/`.
- **`layout`**: when missing, it is inferred from the ratio (`width`/`height`) — portrait → `tall`, landscape → `wide`.
- **`text`**: when present, it is shown next to the photo (light italic, notebook style) and in the lightbox.
- Current trip photos are **placeholders** (picsum.photos) to be replaced with real ones.

## Design

- **Strict black + blue palette**: pure black background (`#000`), midnight-blue surfaces, very light blue text (`#e6eeff`), bright blue accent (`#3b82f6`) for visited countries. No other hue. All colors are tokens in `src/styles/tokens.css`; for transparency use the `--rgb-*` channels (`rgb(var(--rgb-bg) / 0.8)`), never a hard-coded value in a component.
- **Single typeface: DM Sans** (Google Fonts, weights 300–700, roman + italic) across the whole site, via the `--font` token set on `body`. Headings in 500 with tight letter-spacing; annotations in light italic.
- Map: countries without trips in very subtle midnight blue, countries with trips in the blue accent; hover = lighter fill + tooltip.
- **Map zoom on every screen size**: wheel, drag, pinch, double click/tap and +/−/⟲ buttons (×1 to ×8 zoom, panning bounded to the map).
- Trip page: full-screen hero with the cover, then an editorial gallery on a 12-column grid alternating left/right:
  - `full`: full width, centered text below;
  - `wide`: 9 columns, text in the margin;
  - `tall`: narrow portrait, text beside it;
  - `half`: two photos side by side.
- Images fade in once loaded, with an animated placeholder while loading.
- Full-screen lightbox on click (keyboard ←/→/Esc navigation, swipe on mobile).

## Responsive

| Breakpoint | Width | Behavior |
|---|---|---|
| Mobile | < 640px | single-column gallery, text below each photo, country panel as a *bottom sheet* |
| Tablet | 640–1023px | simplified grid, `tall`/`half` on 2 columns |
| Desktop | ≥ 1024px | full editorial grid, floating country panel |

Since small countries are hard to tap on mobile, a **trip list** (grouped by country) is shown below the map.

## Performance — lazy loading

- A single shared `IntersectionObserver` (`useLazyLoad`) with a ~400px `rootMargin`: an image is downloaded just before it enters the screen.
- The `<img>` element is only rendered once its container becomes visible; `loading="lazy"` and `decoding="async"` are added on top.
- Space is reserved with `aspect-ratio` (from `width`/`height`) to avoid layout shift (CLS).
- Only the hero cover image (and the Info portrait) is loaded immediately.
- Country panel thumbnails are only loaded when the panel opens.
- Map geometry is loaded via dynamic import (separate chunk).

## Info page — `src/data/about.json`

```jsonc
{
  "name": "Robin Ferré",
  "photo": "images/portrait.jpg",            // path relative to public/ OR absolute URL
  "photoWidth": 1000, "photoHeight": 1250,   // optional (reserved ratio, defaults to 4/5)
  "paragraphs": ["First paragraph.", "Second paragraph."]
}
```

## Adding a trip

1. Put the full-resolution originals in `originals/<slug>/` (git-ignored, never published). JPEG, HEIC, PNG… are all fine.
2. If the country is new: create `src/data/countries/<country>/country.json` with its `mapName` (e.g. Scotland → `"United Kingdom"`).
3. Optionally create `src/data/countries/<country>/<slug>.json` with just `name` and `date`.
4. Generate the web photos and the trip JSON:
   ```bash
   npm run photos -- originals/<slug> <slug> --trip src/data/countries/<country>/<slug>.json
   ```
   `scripts/web-photos.mjs` (sharp + macOS `sips`/`mdls`) writes `public/photos/<slug>/*.jpg`: EXIF rotation applied, longest side 2400px, JPEG q82, **all metadata stripped (no GPS)**. It lists photos by capture date with real dimensions, and keeps any existing name/date/description/cover and per-photo alt/text/layout. Re-run it safely after adding photos or writing texts.
5. Run `npm run dev` to check: the country lights up on the map and the trip appears in the trip list.

Never put originals directly in `public/`: they are heavy (2–13 MB), may contain GPS location, and HEIC does not display in Chrome/Firefox.
