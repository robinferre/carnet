import { onMounted, ref, watch, type Ref } from 'vue'
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import { select, type Selection } from 'd3-selection'
import { feature } from 'topojson-client'
import type { Feature, Geometry } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'
import { attachMapZoom, type MapZoomControls } from './useMapZoom'

/** Logical viewBox size; the SVG is then scaled with CSS. */
export const MAP_WIDTH = 960
export const MAP_HEIGHT = 500

const EXCLUDED_COUNTRIES = new Set(['Antarctica'])

type CountryProperties = { name: string }
type CountryFeature = Feature<Geometry, CountryProperties>
type WorldTopology = Topology<{ countries: GeometryCollection<CountryProperties> }>

export type MapStatus = 'loading' | 'ready' | 'error'

export interface CountryHover {
  countryKey: string
  event: PointerEvent
}

export interface WorldMapOptions {
  /** Countries (world-atlas names) to highlight and make clickable. */
  visitedCountries: Set<string>
  selectedCountry: Ref<string | null>
  /** `null` when the user clicks outside a visited country. */
  onSelect: (countryKey: string | null) => void
  onHover: (hover: CountryHover | null) => void
}

/** Loads the geometry in a separate chunk to keep the first render light. */
async function loadCountries(): Promise<CountryFeature[]> {
  const topology = (await import('world-atlas/countries-110m.json')).default as unknown as WorldTopology
  const collection = feature(topology, topology.objects.countries)
  return collection.features.filter((country) => !EXCLUDED_COUNTRIES.has(country.properties.name))
}

/** D3 rendering of the world map in the target SVG, with hover, selection and zoom. */
export function useWorldMap(svgRef: Ref<SVGSVGElement | null>, options: WorldMapOptions) {
  const status = ref<MapStatus>('loading')

  let mapZoom: MapZoomControls | null = null
  let svg: Selection<SVGSVGElement, unknown, null, undefined> | null = null

  function render(countries: CountryFeature[], svgElement: SVGSVGElement): void {
    const projection = geoNaturalEarth1().fitExtent(
      [
        [4, 4],
        [MAP_WIDTH - 4, MAP_HEIGHT - 4],
      ],
      { type: 'Sphere' },
    )
    const path = geoPath(projection)
    const isVisited = (country: CountryFeature) => options.visitedCountries.has(country.properties.name)

    svg = select(svgElement).attr('viewBox', `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`)
    svg.selectAll('*').remove()

    const layer = svg.append('g').attr('class', 'map-layer')
    layer.append('path').attr('class', 'map-sphere').attr('d', path({ type: 'Sphere' }))
    layer.append('path').attr('class', 'map-graticule').attr('d', path(geoGraticule10()))

    layer
      .append('g')
      .selectAll<SVGPathElement, CountryFeature>('path')
      .data(countries)
      .join('path')
      .attr('d', path)
      .attr('data-country', (country) => country.properties.name)
      .classed('map-country', true)
      .classed('map-country--visited', isVisited)
      .attr('tabindex', (country) => (isVisited(country) ? 0 : null))
      .attr('role', (country) => (isVisited(country) ? 'button' : null))
      .attr('aria-label', (country) => (isVisited(country) ? country.properties.name : null))
      .on('click', (event: MouseEvent, country) => {
        event.stopPropagation()
        options.onSelect(isVisited(country) ? country.properties.name : null)
      })
      .on('keydown', (event: KeyboardEvent, country) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        options.onSelect(country.properties.name)
      })
      .on('pointermove', (event: PointerEvent, country) => {
        if (event.pointerType === 'mouse') options.onHover({ countryKey: country.properties.name, event })
      })
      .on('pointerleave', () => options.onHover(null))

    // Click in the ocean: deselect.
    svg.on('click', () => options.onSelect(null))

    mapZoom = attachMapZoom(svg, layer, MAP_WIDTH, MAP_HEIGHT)

    highlightSelected(options.selectedCountry.value)
  }

  function highlightSelected(countryKey: string | null): void {
    svg
      ?.selectAll<SVGPathElement, CountryFeature>('.map-country')
      .classed('is-selected', (country) => country.properties.name === countryKey)
  }

  watch(options.selectedCountry, highlightSelected)

  onMounted(async () => {
    try {
      const countries = await loadCountries()
      if (!svgRef.value) return
      render(countries, svgRef.value)
      status.value = 'ready'

      if (import.meta.env.DEV) {
        const known = new Set(countries.map((country) => country.properties.name))
        for (const key of options.visitedCountries) {
          if (!known.has(key)) console.warn(`[map] country unknown to world-atlas: "${key}"`)
        }
      }
    } catch (error) {
      console.error('[map] failed to load the map', error)
      status.value = 'error'
    }
  })

  return {
    status,
    zoomIn: () => mapZoom?.zoomIn(),
    zoomOut: () => mapZoom?.zoomOut(),
    resetZoom: () => mapZoom?.reset(),
  }
}
