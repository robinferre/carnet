<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLazyLoad } from '@/composables/useLazyLoad'
import { resolveAssetUrl } from '@/services/portfolio'

const props = withDefaults(
  defineProps<{
    src: string
    alt?: string
    width?: number
    height?: number
    /** Ratio used while the real dimensions are unknown. */
    fallbackRatio?: number
    /** Loads immediately (e.g. a cover image above the fold). */
    eager?: boolean
    /** `cover` fills the parent container instead of reserving a ratio. */
    fit?: 'ratio' | 'cover'
  }>(),
  { alt: '', fallbackRatio: 3 / 2, eager: false, fit: 'ratio' },
)

const root = ref<HTMLElement | null>(null)
const { isVisible } = useLazyLoad(root, { eager: props.eager })

const isLoaded = ref(false)
const hasError = ref(false)
const naturalRatio = ref<number | null>(null)

const url = computed(() => resolveAssetUrl(props.src))

const ratio = computed(() => {
  if (props.width && props.height) return props.width / props.height
  return naturalRatio.value ?? props.fallbackRatio
})

const style = computed(() => (props.fit === 'ratio' ? { aspectRatio: String(ratio.value) } : undefined))

function onLoad(event: Event): void {
  const image = event.target as HTMLImageElement
  if (image.naturalWidth && image.naturalHeight) naturalRatio.value = image.naturalWidth / image.naturalHeight
  isLoaded.value = true
}
</script>

<template>
  <div
    ref="root"
    class="lazy-image"
    :class="[`lazy-image--${fit}`, { 'is-loaded': isLoaded, 'has-error': hasError }]"
    :style="style"
  >
    <img
      v-if="isVisible"
      :src="url"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : 'auto'"
      decoding="async"
      @load="onLoad"
      @error="hasError = true"
    />
  </div>
</template>

<style scoped>
.lazy-image {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: var(--color-surface);
}

.lazy-image--cover {
  position: absolute;
  inset: 0;
  height: 100%;
}

/* Animated placeholder while loading */
.lazy-image::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 30%, rgb(var(--rgb-text) / 0.04) 50%, transparent 70%);
  background-size: 200% 100%;
  animation: shimmer 1.6s linear infinite;
}

.lazy-image.is-loaded::before,
.lazy-image.has-error::before {
  display: none;
}

.lazy-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transform: scale(1.02);
  transition:
    opacity 900ms var(--ease-out),
    transform 1400ms var(--ease-out);
}

.lazy-image.is-loaded img {
  opacity: 1;
  transform: none;
}

@keyframes shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
}
</style>
