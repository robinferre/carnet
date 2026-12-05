import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { SITE_NAME } from '@/config/site'
import HomeView from '@/views/HomeView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/info',
    name: 'info',
    component: () => import('@/views/InfoView.vue'),
    meta: { title: 'Info' },
  },
  {
    path: '/trip/:slug',
    name: 'trip',
    // Separate chunk: the gallery code is only loaded on the first trip visit.
    component: () => import('@/views/TripView.vue'),
    props: true,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

export const router = createRouter({
  // Hash history: no server configuration needed on static hosting.
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 80, behavior: 'smooth' }
    return { top: 0 }
  },
})

/** Tab title: "<page> — Robin Ferré - Carnet", or the site name alone. */
export function setPageTitle(title?: string): void {
  document.title = title ? `${title} — ${SITE_NAME}` : SITE_NAME
}

router.afterEach((to) => {
  // Trip pages set their own title (the trip name).
  if (to.name !== 'trip') setPageTitle(to.meta.title as string | undefined)
})
