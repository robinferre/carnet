<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import TripHero from '@/components/trip/TripHero.vue'
import PhotoGallery from '@/components/trip/PhotoGallery.vue'
import PhotoLightbox from '@/components/trip/PhotoLightbox.vue'
import TripFooterNav from '@/components/trip/TripFooterNav.vue'
import NotFoundView from './NotFoundView.vue'
import { useLightbox } from '@/composables/useLightbox'
import { getTripBySlug, getTripsByCountry } from '@/services/portfolio'
import { setPageTitle } from '@/router'

const props = defineProps<{ slug: string }>()

const trip = computed(() => getTripBySlug(props.slug))
const photos = computed(() => trip.value?.photos ?? [])
const otherTrips = computed(() =>
  trip.value ? getTripsByCountry(trip.value.countryKey).filter((other) => other.slug !== trip.value?.slug) : [],
)

const lightbox = useLightbox(photos)

watchEffect(() => {
  lightbox.close()
  setPageTitle(trip.value?.name ?? 'Trip not found')
})
</script>

<template>
  <article v-if="trip" :key="trip.slug" class="trip">
    <TripHero :trip="trip" />
    <PhotoGallery :photos="trip.photos" @open="lightbox.open" />
    <TripFooterNav :other-trips="otherTrips" />
    <PhotoLightbox
      :photo="lightbox.current.value"
      :index="lightbox.currentIndex.value ?? 0"
      :total="photos.length"
      @close="lightbox.close"
      @next="lightbox.next"
      @prev="lightbox.prev"
    />
  </article>
  <NotFoundView v-else />
</template>
