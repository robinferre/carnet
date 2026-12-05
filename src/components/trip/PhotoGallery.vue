<script setup lang="ts">
import { computed } from 'vue'
import GalleryItem from './GalleryItem.vue'
import { resolveLayout } from '@/services/portfolio'
import type { Photo, PhotoLayout } from '@/types/portfolio'

const props = defineProps<{ photos: Photo[] }>()
const emit = defineEmits<{ open: [index: number] }>()

interface GalleryEntry {
  photo: Photo
  layout: PhotoLayout
  side: 'left' | 'right'
}

/** Computes each photo layout and alternates left/right for asymmetric formats. */
const entries = computed<GalleryEntry[]>(() => {
  let nextSide: 'left' | 'right' = 'left'
  return props.photos.map((photo) => {
    const layout = resolveLayout(photo)
    const side = nextSide
    if (layout === 'wide' || layout === 'tall') nextSide = nextSide === 'left' ? 'right' : 'left'
    return { photo, layout, side }
  })
})
</script>

<template>
  <section class="gallery container" aria-label="Trip photos">
    <GalleryItem
      v-for="(entry, index) in entries"
      :key="entry.photo.src"
      :photo="entry.photo"
      :layout="entry.layout"
      :side="entry.side"
      :index="index"
      @open="emit('open', index)"
    />
  </section>
</template>

<style scoped>
.gallery {
  display: grid;
  gap: 3.5rem;
  padding-block: clamp(3rem, 8vw, 6rem);
}

@media (min-width: 640px) {
  .gallery {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    column-gap: var(--gutter);
    row-gap: clamp(5rem, 11vw, 10rem);
  }
}
</style>
