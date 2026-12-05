<script setup lang="ts">
import { SITE_NAME } from '@/config/site'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <p>© {{ year }} {{ SITE_NAME }} — All photographs are protected by copyright.</p>
  </footer>
</template>

<style scoped>
.footer {
  padding: 3rem var(--gutter) calc(3rem + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--color-border);
  color: var(--color-text-faint);
  font-size: 0.78rem;
  letter-spacing: 0.04em;
  text-align: center;
}
</style>
