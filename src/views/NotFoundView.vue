<template>
  <section class="not-found container">
    <p class="eyebrow">Error 404</p>
    <h1>This path leads nowhere.</h1>
    <RouterLink :to="{ name: 'home' }" class="not-found__link">← Back to the map</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 1.25rem;
  min-height: 80svh;
}

.not-found h1 {
  font-size: clamp(2.5rem, 7vw, 5rem);
}

.not-found__link {
  color: var(--color-accent);
}
</style>
