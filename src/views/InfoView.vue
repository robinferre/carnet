<script setup lang="ts">
import LazyImage from '@/components/ui/LazyImage.vue'
import { getAbout } from '@/services/about'

const about = getAbout()
</script>

<template>
  <section class="info container">
    <LazyImage
      class="info__photo"
      :src="about.photo"
      :alt="`Portrait of ${about.name}`"
      :width="about.photoWidth"
      :height="about.photoHeight"
      :fallback-ratio="4 / 5"
      eager
    />

    <div class="info__text">
      <p class="eyebrow">Info</p>
      <h1 class="info__name">{{ about.name }}</h1>
      <p v-for="(paragraph, index) in about.paragraphs" :key="index" class="info__paragraph">
        {{ paragraph }}
      </p>
      <RouterLink class="info__link" :to="{ name: 'home' }">See the map →</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.info {
  display: grid;
  gap: 2.5rem;
  align-items: center;
  min-height: 100svh;
  padding-block: calc(var(--header-height) + 2rem) 4rem;
}

.info__photo {
  max-width: 28rem;
  border-radius: var(--radius);
}

.info__name {
  margin: 0.75rem 0 1.5rem;
  font-size: clamp(2.6rem, 6vw, 4.5rem);
}

.info__paragraph {
  max-width: 36rem;
  font-size: clamp(1.05rem, 1.5vw, 1.2rem);
  color: var(--color-text-muted);
}

.info__paragraph + .info__paragraph {
  margin-top: 1rem;
}

.info__link {
  display: inline-block;
  margin-top: 2rem;
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--color-accent);
  transition: color 200ms;
}

.info__link:hover {
  color: var(--color-accent-strong);
}

@media (min-width: 768px) {
  .info {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: clamp(3rem, 6vw, 6rem);
  }

  .info__photo {
    max-width: none;
  }
}
</style>
