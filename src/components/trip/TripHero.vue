<script setup lang="ts">
import LazyImage from '@/components/ui/LazyImage.vue'
import type { TripWithCountry } from '@/types/portfolio'

defineProps<{ trip: TripWithCountry }>()
</script>

<template>
  <header class="hero">
    <!-- The only image loaded immediately on the page -->
    <LazyImage :src="trip.cover" :alt="trip.name" fit="cover" eager />
    <div class="hero__shade" aria-hidden="true" />

    <div class="hero__content container">
      <p class="eyebrow">
        {{ trip.countryLabel }}<template v-if="trip.date"> · {{ trip.date }}</template>
      </p>
      <h1 class="hero__title">{{ trip.name }}</h1>
      <p v-if="trip.description" class="hero__description">{{ trip.description }}</p>
    </div>

    <span class="hero__scroll" aria-hidden="true" />
  </header>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: 100svh;
  overflow: hidden;
}

.hero__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, var(--color-bg) 0%, rgb(var(--rgb-bg) / 0.55) 35%, rgb(var(--rgb-bg) / 0.1) 70%),
    linear-gradient(to bottom, rgb(var(--rgb-bg) / 0.6), transparent 25%);
}

.hero__content {
  position: relative;
  padding-bottom: clamp(4rem, 12vh, 8rem);
  animation: rise 1.2s var(--ease-out) both 200ms;
}

.hero__title {
  margin-top: 0.75rem;
  max-width: 14ch;
  font-size: clamp(3rem, 10vw, 8.5rem);
  line-height: 0.95;
}

.hero__description {
  margin-top: 1.5rem;
  max-width: 38rem;
  font-size: clamp(1.15rem, 2vw, 1.45rem);
  font-style: italic;
  color: var(--color-text-muted);
}

.hero__scroll {
  position: absolute;
  left: 50%;
  bottom: 1.5rem;
  width: 1px;
  height: 3rem;
  background: linear-gradient(to bottom, transparent, var(--color-accent));
  animation: pulse 2.4s ease-in-out infinite;
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
}

@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}

@media (max-width: 639px) {
  .hero {
    min-height: 85svh;
  }
  .hero__scroll {
    display: none;
  }
}
</style>
