<script setup lang="ts">
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
</script>

<template>
  <AppHeader />
  <main class="app-main">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <!-- The map stays cached: zoom and selection are kept when coming back. -->
        <KeepAlive include="HomeView">
          <component :is="Component" />
        </KeepAlive>
      </Transition>
    </RouterView>
  </main>
  <AppFooter />
</template>

<style scoped>
.app-main {
  min-height: 100svh;
}
</style>
