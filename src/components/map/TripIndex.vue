<script setup lang="ts">
import { getTripsGroupedByCountry } from '@/services/portfolio'

const groups = getTripsGroupedByCountry()
</script>

<template>
  <section id="index" class="trip-index container" aria-labelledby="trip-index-title">
    <h2 id="trip-index-title" class="trip-index__title">All trips</h2>

    <div class="trip-index__grid">
      <div v-for="group in groups" :key="group.countryKey" class="trip-index__group">
        <p class="eyebrow">{{ group.countryLabel }}</p>
        <ul>
          <li v-for="trip in group.trips" :key="trip.slug">
            <RouterLink :to="{ name: 'trip', params: { slug: trip.slug } }" class="trip-index__link">
              <span>{{ trip.name }}</span>
              <span v-if="trip.date" class="trip-index__date">{{ trip.date }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.trip-index {
  padding-block: clamp(4rem, 10vw, 8rem);
}

.trip-index__title {
  margin-bottom: 3rem;
  font-size: clamp(2.2rem, 5vw, 3.5rem);
}

.trip-index__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  gap: 2.5rem var(--gutter);
}

.trip-index__group ul {
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--color-border);
}

.trip-index__link {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 1.35rem;
  transition: color 200ms, padding 300ms var(--ease-out);
}

.trip-index__link:hover {
  color: var(--color-accent-strong);
  padding-left: 0.4rem;
}

.trip-index__date {
  flex-shrink: 0;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}
</style>
