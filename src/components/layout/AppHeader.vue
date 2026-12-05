<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const isScrolled = ref(false);

function updateScrolled(): void {
  isScrolled.value = window.scrollY > 24;
}

onMounted(() => {
  updateScrolled();
  window.addEventListener("scroll", updateScrolled, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", updateScrolled));
</script>

<template>
  <header class="header" :class="{ 'header--scrolled': isScrolled }">
    <RouterLink class="header__brand" :to="{ name: 'home' }">
      Robin Ferré <span class="header__dot">Carnet</span>
    </RouterLink>
    <nav class="header__nav" aria-label="Main navigation">
      <RouterLink :to="{ name: 'info' }">Info</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(var(--header-height) + env(safe-area-inset-top, 0px));
  padding: env(safe-area-inset-top, 0px) var(--gutter) 0;
  background: linear-gradient(
    to bottom,
    rgb(var(--rgb-bg) / 0.85),
    transparent
  );
  transition:
    background var(--duration) var(--ease-out),
    backdrop-filter var(--duration);
}

.header--scrolled {
  background: rgb(var(--rgb-bg) / 0.78);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.header__brand {
  font-size: 1.6rem;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.header__dot {
  color: var(--color-accent);
}

.header__nav {
  display: flex;
  gap: clamp(1rem, 3vw, 2.25rem);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.header__nav a {
  color: var(--color-text-muted);
  transition: color 200ms;
}

.header__nav a:hover,
.header__nav a.router-link-active {
  color: var(--color-text);
}
</style>
