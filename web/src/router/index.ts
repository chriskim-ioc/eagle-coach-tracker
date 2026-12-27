// Router configuration. Defines routes for the public status pages and the coach app area.
import { createRouter, createWebHistory } from 'vue-router'
import { requireCoachGuard } from './guards'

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
      meta: { noindex: true },
    },
    {
      path: '/u/:token',
      name: 'unit-status',
      component: () => import('../views/UnitStatusView.vue'),
      meta: { noindex: true },
    },
    {
      path: '/b/:token',
      name: 'bor',
      component: () => import('../views/BorView.vue'),
      meta: { noindex: true },
    },
    {
      path: '/app',
      name: 'app-home',
      component: () => import('../views/AppHomeView.vue'),
      meta: { requiresCoach: true },
      beforeEnter: requireCoachGuard,
    },
    {
      path: '/app/units',
      name: 'units',
      component: () => import('../views/UnitsView.vue'),
      meta: { requiresCoach: true },
      beforeEnter: requireCoachGuard,
    },
    {
      path: '/app/scouts',
      name: 'scouts',
      component: () => import('../views/ScoutsView.vue'),
      meta: { requiresCoach: true },
      beforeEnter: requireCoachGuard,
    },
    {
      path: '/app/scouts/:id',
      name: 'scout-detail',
      component: () => import('../views/ScoutDetailView.vue'),
      meta: { requiresCoach: true },
      beforeEnter: requireCoachGuard,
    },
    {
      path: '/not-authorized',
      name: 'not-authorized',
      component: () => import('../views/NotAuthorizedView.vue'),
    },
    ...(import.meta.env.DEV
      ? [
          {
            path: '/dev/ui',
            name: 'dev-ui',
            component: () => import('../views/DevUiView.vue'),
          },
        ]
      : []),
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router