import { computed, ref, type Ref } from 'vue'

/** Lightbox state: current index and circular navigation. */
export function useLightbox<T>(items: Ref<readonly T[]>) {
  const currentIndex = ref<number | null>(null)

  const isOpen = computed(() => currentIndex.value !== null)
  const current = computed(() => (currentIndex.value === null ? null : items.value[currentIndex.value] ?? null))

  function open(index: number): void {
    currentIndex.value = index
  }

  function close(): void {
    currentIndex.value = null
  }

  function step(delta: number): void {
    if (currentIndex.value === null || items.value.length === 0) return
    const count = items.value.length
    currentIndex.value = (currentIndex.value + delta + count) % count
  }

  return {
    currentIndex,
    current,
    isOpen,
    open,
    close,
    next: () => step(1),
    prev: () => step(-1),
  }
}
