<script setup lang="ts">
import { computed, ref } from 'vue'
import WorldMap from '@/components/map/WorldMap.vue'
import CountryPanel from '@/components/map/CountryPanel.vue'
import TripIndex from '@/components/map/TripIndex.vue'
import { getCountryLabel, getTripsByCountry, getVisitedCountryKeys } from '@/services/portfolio'

const visitedCountries = getVisitedCountryKeys()
const selectedCountry = ref<string | null>(null)

const selectedTrips = computed(() => (selectedCountry.value ? getTripsByCountry(selectedCountry.value) : []))
const selectedLabel = computed(() => (selectedCountry.value ? getCountryLabel(selectedCountry.value) : ''))
</script>

<template>
  <div class="home">
    <h1 class="visually-hidden">Robin Ferré - Carnet</h1>

    <section class="home__map container" aria-label="Interactive map">
      <WorldMap
        :visited-countries="visitedCountries"
        :selected-country="selectedCountry"
        @select="selectedCountry = $event"
      />
      <Transition name="panel">
        <CountryPanel
          v-if="selectedCountry"
          :key="selectedCountry"
          :country-label="selectedLabel"
          :trips="selectedTrips"
          @close="selectedCountry = null"
        />
      </Transition>
    </section>

    <TripIndex />
  </div>
</template>

<style scoped>
.home {
  padding-top: calc(var(--header-height) + 1.5rem);
}

.home__map {
  position: relative;
}

.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 300ms ease,
    transform 400ms var(--ease-out);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
