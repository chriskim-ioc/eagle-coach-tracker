// Router configuration. Defines routes for the public status pages and the coach app area.
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
    },
    {
      path: '/s/:token',
      name: 'scout-status',
      component: () => import('../views/ScoutStatusView.vue'),
    },
    {
      path: '/u/:token',
      name: 'unit-status',
      component: () => import('../views/UnitStatusView.vue'),
    },
    {
      path: '/b/:token',
      name: 'bor',
      component: () => import('../views/BorView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router