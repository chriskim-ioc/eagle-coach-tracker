// Router configuration. Defines routes for the public status pages and the coach app area.
import { createRouter, createWebHistory } from 'vue-router'
import { requireCoachGuard } from './guards'
import AppShell from '@/components/layout/AppShell.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { title: 'Home' },
    },
    {
      path: '/s/:token',
      name: 'scout-status',
      component: () => import('../views/ScoutStatusView.vue'),
      meta: { noindex: true, title: 'Eagle Progress' },
    },
    {
      path: '/u/:token',
      name: 'unit-status',
      component: () => import('../views/UnitStatusView.vue'),
      meta: { noindex: true, title: 'Eagle Progress' },
    },
    {
      path: '/b/:token',
      name: 'bor',
      component: () => import('../views/BorView.vue'),
      meta: { noindex: true, title: 'Eagle Progress' },
    },
    {
      path: '/app',
      component: AppShell,
      meta: { requiresCoach: true },
      beforeEnter: requireCoachGuard,
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('../views/AppHomeView.vue'),
          meta: { requiresCoach: true, title: 'Dashboard' },
        },
        {
          path: 'scouts',
          name: 'scouts',
          component: () => import('../views/ScoutsView.vue'),
          meta: { requiresCoach: true, title: 'Scouts' },
        },
        {
          path: 'scouts/:id',
          name: 'scout-detail',
          component: () => import('../views/ScoutDetailView.vue'),
          meta: { requiresCoach: true, title: 'Scout Detail' },
        },
        {
          path: 'units',
          name: 'units',
          component: () => import('../views/UnitsView.vue'),
          meta: { requiresCoach: true, title: 'Units' },
        },
      ],
    },
    {
      path: '/not-authorized',
      name: 'not-authorized',
      component: () => import('../views/NotAuthorizedView.vue'),
      meta: { title: 'Not Authorized' },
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
      meta: { title: 'Page Not Found' },
    },
  ],
})

// Set page title after each route navigation
router.afterEach((to) => {
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - Eagle Coach Tracker` : 'Eagle Coach Tracker'
})

export default router