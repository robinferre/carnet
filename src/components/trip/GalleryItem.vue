<script setup lang="ts">
import { computed } from 'vue'
import LazyImage from '@/components/ui/LazyImage.vue'
import type { Photo, PhotoLayout } from '@/types/portfolio'

const props = defineProps<{
  photo: Photo
  layout: PhotoLayout
  /** Image side for asymmetric layouts (wide, tall). */
  side: 'left' | 'right'
  index: number
}>()

const emit = defineEmits<{ open: [] }>()

const number = computed(() => String(props.index + 1).padStart(2, '0'))
const fallbackRatio = computed(() => (props.layout === 'tall' ? 2 / 3 : 3 / 2))
</script>

<template>
  <figure class="shot" :class="[`shot--${layout}`, `shot--${side}`, { 'shot--annotated': photo.text }]">
    <button type="button" class="shot__media" :aria-label="`Enlarge photo ${number}`" @click="emit('open')">
      <LazyImage
        :src="photo.src"
        :alt="photo.alt"
        :width="photo.width"
        :height="photo.height"
        :fallback-ratio="fallbackRatio"
      />
    </button>

    <figcaption v-if="photo.text" class="shot__text">
      <span class="shot__number">{{ number }}</span>
      <p>{{ photo.text }}</p>
    </figcaption>
  </figure>
</template>

<style scoped>
/* ---- Base (mobile): one column, text below the image ---- */
.shot {
  margin: 0;
}

.shot__media {
  display: block;
  width: 100%;
  cursor: zoom-in;
}

.shot__media :deep(img) {
  transition:
    opacity 900ms var(--ease-out),
    transform 1400ms var(--ease-out),
    filter 400ms ease;
}

.shot__media:hover :deep(img) {
  filter: brightness(1.06);
}

.shot__text {
  margin-top: 1rem;
  max-width: 34rem;
}

.shot__number {
  display: inline-block;
  margin-bottom: 0.4rem;
  padding-top: 0.6rem;
  border-top: 1px solid var(--color-accent);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: var(--color-accent);
}

.shot__text p {
  font-size: clamp(1.2rem, 1.8vw, 1.55rem);
  font-style: italic;
  line-height: 1.35;
  color: var(--color-text);
}

/* ---- Tablet and desktop: 12-column editorial grid (subgrid) ---- */
@media (min-width: 640px) {
  .shot {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: subgrid;
    align-items: end;
  }

  .shot__media,
  .shot__text {
    grid-row: 1;
  }

  .shot__text {
    margin-top: 0;
  }

  /* full: full width, centered text below */
  .shot--full .shot__media {
    grid-column: 1 / -1;
  }
  .shot--full .shot__text {
    grid-row: 2;
    grid-column: 3 / 11;
    justify-self: center;
    margin-top: 2rem;
    text-align: center;
  }

  /* wide: large image, text in the margin */
  .shot--wide.shot--left .shot__media {
    grid-column: 1 / 10;
  }
  .shot--wide.shot--left .shot__text {
    grid-column: 10 / 13;
  }
  .shot--wide.shot--right .shot__media {
    grid-column: 4 / 13;
  }
  .shot--wide.shot--right .shot__text {
    grid-column: 1 / 4;
    text-align: right;
    justify-self: end;
  }

  /* tall: narrow portrait, text beside it, vertically centered */
  .shot--tall {
    align-items: center;
  }
  .shot--tall.shot--left .shot__media {
    grid-column: 2 / 7;
  }
  .shot--tall.shot--left .shot__text {
    grid-column: 8 / 12;
  }
  .shot--tall.shot--right .shot__media {
    grid-column: 7 / 12;
  }
  .shot--tall.shot--right .shot__text {
    grid-column: 2 / 6;
    text-align: right;
    justify-self: end;
  }

  /* half: two photos side by side */
  .shot--half {
    grid-column: span 6;
    display: block;
  }
  .shot--half .shot__text {
    margin-top: 1rem;
  }
}

/* Tablet: "wide" text moves below the image (margin too narrow) */
@media (min-width: 640px) and (max-width: 1023px) {
  .shot--wide.shot--left .shot__media,
  .shot--wide.shot--right .shot__media {
    grid-column: 1 / -1;
  }
  .shot--wide .shot__text {
    grid-row: 2;
    margin-top: 1.25rem;
  }
  .shot--wide.shot--left .shot__text {
    grid-column: 1 / 9;
  }
  .shot--wide.shot--right .shot__text {
    grid-column: 5 / 13;
  }
  .shot--tall.shot--left .shot__media {
    grid-column: 1 / 8;
  }
  .shot--tall.shot--left .shot__text {
    grid-column: 8 / 13;
  }
  .shot--tall.shot--right .shot__media {
    grid-column: 6 / 13;
  }
  .shot--tall.shot--right .shot__text {
    grid-column: 1 / 6;
  }
}
</style>
