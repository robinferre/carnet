import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/** Distance before the viewport at which downloading starts. */
const PRELOAD_MARGIN = '400px 0px'

const callbacks = new WeakMap<Element, () => void>()
let sharedObserver: IntersectionObserver | null = null

/** A single IntersectionObserver for the whole app (cheaper than one per image). */
function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null
  sharedObserver ??= new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        callbacks.get(entry.target)?.()
        callbacks.delete(entry.target)
      }
    },
    { rootMargin: PRELOAD_MARGIN },
  )
  return sharedObserver
}

/**
 * Returns `isVisible`, which becomes `true` (once) when the element approaches
 * the viewport. Without IntersectionObserver support, it is visible immediately.
 */
export function useLazyLoad(target: Ref<Element | null>, options: { eager?: boolean } = {}) {
  const isVisible = ref(Boolean(options.eager))

  onMounted(() => {
    const element = target.value
    if (isVisible.value || !element) return

    const observer = getObserver()
    if (!observer) {
      isVisible.value = true
      return
    }
    callbacks.set(element, () => (isVisible.value = true))
    observer.observe(element)
  })

  onBeforeUnmount(() => {
    const element = target.value
    if (!element) return
    sharedObserver?.unobserve(element)
    callbacks.delete(element)
  })

  return { isVisible }
}
