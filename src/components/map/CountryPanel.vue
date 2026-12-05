<script setup lang="ts">
import { computed } from 'vue'
import LazyImage from '@/components/ui/LazyImage.vue'
import type { TripWithCountry } from '@/types/portfolio'

const props = defineProps<{
  countryLabel: string
  trips: TripWithCountry[]
}>()

const emit = defineEmits<{ close: [] }>()

const countLabel = computed(() => (props.trips.length > 1 ? `${props.trips.length} trips` : '1 trip'))
</script>

<template>
  <aside class="panel" aria-live="polite" :aria-label="`Trips: ${countryLabel}`">
    <button type="button" class="panel__close" aria-label="Close" @click="emit('close')">×</button>
    <p class="eyebrow">{{ countLabel }}</p>
    <h2 class="panel__country">{{ countryLabel }}</h2>

    <ul class="panel__list">
      <li v-for="trip in trips" :key="trip.slug">
        <RouterLink class="panel__trip" :to="{ name: 'trip', params: { slug: trip.slug } }">
          <!-- Thumbnails are only loaded once the panel is open -->
          <LazyImage class="panel__thumb" :src="trip.cover" :fallback-ratio="1" />
          <span class="panel__info">
            <span class="panel__name">{{ trip.name }}</span>
            <span class="panel__meta">
              <template v-if="trip.date">{{ trip.date }} · </template>{{ trip.photos.length }} photos
            </span>
          </span>
          <span class="panel__arrow" aria-hidden="true">→</span>
        </RouterLink>
      </li>
    </ul>
  </aside>
</template>

<style scoped>
.panel {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 10;
  width: min(22rem, calc(100% - 2rem));
  padding: 1.5rem;
  background: rgb(var(--rgb-surface) / 0.92);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 24px 60px rgb(var(--rgb-bg) / 0.6);
}

.panel__close {
  position: absolute;
  top: 0.75rem;
  right: 0.9rem;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--color-text-muted);
}

.panel__close:hover {
  color: var(--color-text);
}

.panel__country {
  margin: 0.35rem 0 1.25rem;
  font-size: 2.2rem;
}

.panel__list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.panel__trip {
  display: grid;
  grid-template-columns: 3.5rem 1fr auto;
  align-items: center;
  gap: 0.9rem;
  padding: 0.5rem;
  margin-inline: -0.5rem;
  border-radius: var(--radius);
  transition: background 200ms;
}

.panel__trip:hover,
.panel__trip:focus-visible {
  background: var(--color-surface-raised);
}

.panel__thumb {
  border-radius: 2px;
}

.panel__info {
  display: grid;
  min-width: 0;
}

.panel__name {
  font-size: 1.3rem;
  line-height: 1.15;
}

.panel__meta {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.panel__arrow {
  color: var(--color-accent);
  transition: transform 250ms var(--ease-out);
}

.panel__trip:hover .panel__arrow {
  transform: translateX(4px);
}

/* Mobile: bottom sheet */
@media (max-width: 639px) {
  .panel {
    position: fixed;
    inset: auto 0 0;
    width: 100%;
    max-height: 70svh;
    overflow-y: auto;
    padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
    border-radius: 14px 14px 0 0;
    border-width: 1px 0 0;
  }
}
</style>
