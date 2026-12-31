// Tests for NavLinks component - verifies active state highlighting.
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import NavLinks from './NavLinks.vue'
import { navItems } from '@/router/navigation'

describe('NavLinks', () => {
  it('renders navigation links', () => {
    const router = createRouter({
      history: createWebHistory(),
      routes: navItems.map(item => ({
        path: `/${item.routeName}`,
        name: item.routeName,
        component: { template: '<div>Test</div>' },
      })),
    })

    const pinia = createPinia()

    const wrapper = mount(NavLinks, {
      global: {
        plugins: [router, pinia],
      },
    })

    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('Scouts')
    expect(wrapper.text()).toContain('Units')
  })

  it('highlights active route', async () => {
    const router = createRouter({
      history: createWebHistory(),
      routes: navItems.map(item => ({
        path: `/${item.routeName}`,
        name: item.routeName,
        component: { template: '<div>Test</div>' },
      })),
    })

    router.push({ name: 'scouts' })
    await router.isReady()

    const pinia = createPinia()

    const wrapper = mount(NavLinks, {
      global: {
        plugins: [router, pinia],
      },
    })

    const links = wrapper.findAll('a')
    const scoutsLink = links.find(link => link.text() === 'Scouts')
    
    expect(scoutsLink?.classes()).toContain('bg-brand-100')
    expect(scoutsLink?.classes()).toContain('text-brand-700')
  })

  it('does not highlight inactive routes', async () => {
    const router = createRouter({
      history: createWebHistory(),
      routes: navItems.map(item => ({
        path: `/${item.routeName}`,
        name: item.routeName,
        component: { template: '<div>Test</div>' },
      })),
    })

    router.push({ name: 'scouts' })
    await router.isReady()

    const pinia = createPinia()

    const wrapper = mount(NavLinks, {
      global: {
        plugins: [router, pinia],
      },
    })

    const links = wrapper.findAll('a')
    const dashboardLink = links.find(link => link.text() === 'Dashboard')
    
    expect(dashboardLink?.classes()).not.toContain('bg-brand-100')
    expect(dashboardLink?.classes()).toContain('text-gray-700')
  })
})