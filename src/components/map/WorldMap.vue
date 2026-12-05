<script setup lang="ts">
import { computed, ref, toRef } from 'vue'
import { useWorldMap, type CountryHover } from '@/composables/useWorldMap'
import { getCountryLabel } from '@/services/portfolio'

const props = defineProps<{
  visitedCountries: Set<string>
  selectedCountry: string | null
}>()

const emit = defineEmits<{
  select: [countryKey: string | null]
}>()

const wrapper = ref<HTMLElement | null>(null)
const svgRef = ref<SVGSVGElement | null>(null)
const hover = ref<{ label: string; x: number; y: number; visited: boolean } | null>(null)

function onHover(event: CountryHover | null): void {
  if (!event || !wrapper.value) {
    hover.value = null
    return
  }
  const bounds = wrapper.value.getBoundingClientRect()
  hover.value = {
    label: getCountryLabel(event.countryKey),
    x: event.event.clientX - bounds.left,
    y: event.event.clientY - bounds.top,
    visited: props.visitedCountries.has(event.countryKey),
  }
}

const { status, zoomIn, zoomOut, resetZoom } = useWorldMap(svgRef, {
  visitedCountries: props.visitedCountries,
  selectedCountry: toRef(props, 'selectedCountry'),
  onSelect: (countryKey) => emit('select', countryKey),
  onHover,
})

const tooltipStyle = computed(() =>
  hover.value ? { transform: `translate(${hover.value.x}px, ${hover.value.y}px)` } : undefined,
)
</script>

<template>
  <div ref="wrapper" class="world-map" :class="`world-map--${status}`">
    <svg ref="svgRef" class="world-map__svg" role="img" aria-label="World map of trips" />

    <div v-if="status === 'ready'" class="world-map__controls">
      <button type="button" aria-label="Zoom in" @click="zoomIn">+</button>
      <button type="button" aria-label="Zoom out" @click="zoomOut">−</button>
      <button type="button" aria-label="Reset view" @click="resetZoom">⟲</button>
    </div>

    <p v-if="status === 'loading'" class="world-map__status">Loading the map…</p>
    <p v-else-if="status === 'error'" class="world-map__status">
      The map could not be loaded. The list of trips is still available below.
    </p>

    <div v-if="hover" class="world-map__tooltip" :class="{ 'is-visited': hover.visited }" :style="tooltipStyle">
      {{ hover.label }}
    </div>
  </div>
</template>

<style scoped>
.world-map {
  position: relative;
  width: 100%;
  aspect-ratio: 960 / 500;
  user-select: none;
}

.world-map__svg {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.world-map__svg:active {
  cursor: grabbing;
}

/* SVG elements are created by D3: :deep() is required to reach them. */
.world-map :deep(.map-sphere) {
  fill: transparent;
  stroke: var(--color-border);
  stroke-width: 0.6;
  vector-effect: non-scaling-stroke;
}

.world-map :deep(.map-graticule) {
  fill: none;
  stroke: rgb(var(--rgb-text) / 0.035);
  stroke-width: 0.5;
  vector-effect: non-scaling-stroke;
}

.world-map :deep(.map-country) {
  fill: var(--color-land);
  stroke: var(--color-bg);
  stroke-width: 0.5;
  vector-effect: non-scaling-stroke;
  transition: fill 250ms ease;
}

.world-map :deep(.map-country:hover) {
  fill: var(--color-land-hover);
}

.world-map :deep(.map-country--visited) {
  fill: var(--color-accent);
  fill-opacity: 0.75;
  cursor: pointer;
  outline: none;
}

.world-map :deep(.map-country--visited:hover),
.world-map :deep(.map-country--visited:focus-visible) {
  fill: var(--color-accent-strong);
  fill-opacity: 1;
}

.world-map :deep(.map-country.is-selected) {
  fill: var(--color-accent-strong);
  fill-opacity: 1;
  stroke: var(--color-text);
  stroke-width: 1;
}

.world-map__controls {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 1px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
}

.world-map__controls button {
  width: 2.25rem;
  height: 2.25rem;
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 1.05rem;
  transition: color 200ms, background 200ms;
}

.world-map__controls button:hover,
.world-map__controls button:active {
  background: var(--color-surface-raised);
  color: var(--color-text);
}

.world-map__status {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--gutter);
  color: var(--color-text-muted);
  font-size: 0.9rem;
  text-align: center;
}

.world-map__tooltip {
  position: absolute;
  top: 0;
  left: 0;
  margin: -2.6rem 0 0 0.75rem;
  padding: 0.35rem 0.7rem;
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 0.78rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  pointer-events: none;
}

.world-map__tooltip.is-visited {
  color: var(--color-accent-strong);
  border-color: rgb(var(--rgb-accent) / 0.4);
}
</style>
