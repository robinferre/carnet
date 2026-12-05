<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { resolveAssetUrl } from '@/services/portfolio'
import type { Photo } from '@/types/portfolio'

const props = defineProps<{
  photo: Photo | null
  index: number
  total: number
}>()

const emit = defineEmits<{ close: []; next: []; prev: [] }>()

const SWIPE_THRESHOLD = 50
let touchStartX: number | null = null

const counter = computed(() => `${props.index + 1} / ${props.total}`)

function onKeydown(event: KeyboardEvent): void {
  const actions: Record<string, () => void> = {
    Escape: () => emit('close'),
    ArrowRight: () => emit('next'),
    ArrowLeft: () => emit('prev'),
  }
  actions[event.key]?.()
}

function onTouchStart(event: TouchEvent): void {
  touchStartX = event.touches[0]?.clientX ?? null
}

function onTouchEnd(event: TouchEvent): void {
  const endX = event.changedTouches[0]?.clientX
  if (touchStartX === null || endX === undefined) return
  const delta = endX - touchStartX
  if (Math.abs(delta) < SWIPE_THRESHOLD) return
  if (delta < 0) emit('next')
  else emit('prev')
  touchStartX = null
}

/** Locks page scroll and listens to the keyboard while the lightbox is open. */
function setActive(active: boolean): void {
  document.documentElement.style.overflow = active ? 'hidden' : ''
  if (active) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
}

watch(
  () => props.photo !== null,
  (isOpen) => setActive(isOpen),
  { immediate: true },
)
onBeforeUnmount(() => setActive(false))
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div
        v-if="photo"
        class="lightbox"
        role="dialog"
        aria-modal="true"
        aria-label="Full-screen photo"
        @click.self="emit('close')"
        @touchstart.passive="onTouchStart"
        @touchend="onTouchEnd"
      >
        <button type="button" class="lightbox__close" aria-label="Close" @click="emit('close')">×</button>
        <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Previous photo" @click="emit('prev')">‹</button>

        <figure class="lightbox__figure" @click.self="emit('close')">
          <img :key="photo.src" :src="resolveAssetUrl(photo.src)" :alt="photo.alt ?? ''" class="lightbox__img" />
          <figcaption v-if="photo.text" class="lightbox__caption">{{ photo.text }}</figcaption>
        </figure>

        <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Next photo" @click="emit('next')">›</button>
        <p class="lightbox__counter">{{ counter }}</p>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  padding: env(safe-area-inset-top, 0px) 0 env(safe-area-inset-bottom, 0px);
  background: rgb(var(--rgb-bg) / 0.96);
}

.lightbox__figure {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
  margin: 0;
  min-width: 0;
  padding: 4rem 0;
}

.lightbox__img {
  max-width: 100%;
  max-height: calc(100svh - 12rem);
  object-fit: contain;
  animation: fade-in 400ms ease;
}

.lightbox__caption {
  max-width: 40rem;
  padding-inline: 1rem;
  font-size: 1.25rem;
  font-style: italic;
  text-align: center;
  color: var(--color-text-muted);
}

.lightbox__nav,
.lightbox__close {
  color: var(--color-text-muted);
  transition: color 200ms;
}

.lightbox__nav:hover,
.lightbox__close:hover {
  color: var(--color-text);
}

.lightbox__nav {
  width: clamp(3rem, 8vw, 6rem);
  height: 100%;
  font-size: 2.5rem;
  font-weight: 200;
}

.lightbox__close {
  position: absolute;
  top: calc(1rem + env(safe-area-inset-top, 0px));
  right: 1.25rem;
  z-index: 1;
  font-size: 2rem;
  line-height: 1;
}

.lightbox__counter {
  position: absolute;
  left: 50%;
  bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: var(--color-text-faint);
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 300ms ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

/* Mobile: swipe navigation, arrows hidden to free up width */
@media (max-width: 639px) {
  .lightbox {
    grid-template-columns: 1fr;
  }
  .lightbox__nav {
    display: none;
  }
}
</style>
