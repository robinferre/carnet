<script setup lang="ts">
import type { TripWithCountry } from '@/types/portfolio'

defineProps<{ otherTrips: TripWithCountry[] }>()
</script>

<template>
  <nav class="trip-nav container" aria-label="Keep exploring">
    <template v-if="otherTrips.length">
      <p class="eyebrow">Elsewhere in this country</p>
      <ul class="trip-nav__list">
        <li v-for="trip in otherTrips" :key="trip.slug">
          <RouterLink :to="{ name: 'trip', params: { slug: trip.slug } }">{{ trip.name }}</RouterLink>
        </li>
      </ul>
    </template>
    <RouterLink class="trip-nav__back" :to="{ name: 'home' }">← Back to the map</RouterLink>
  </nav>
</template>

<style scoped>
.trip-nav {
  display: grid;
  justify-items: center;
  gap: 1.5rem;
  padding-block: 4rem 6rem;
  text-align: center;
}

.trip-nav__list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.trip-nav__list a {
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  transition: color 200ms;
}

.trip-nav__list a:hover {
  color: var(--color-accent-strong);
}

.trip-nav__back {
  margin-top: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  transition: color 200ms;
}

.trip-nav__back:hover {
  color: var(--color-accent);
}
</style>
