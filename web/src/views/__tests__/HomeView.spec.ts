// Basic test to verify Vue Test Utils and Vitest are set up correctly.
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import HomeView from '../HomeView.vue'

describe('HomeView', () => {
  it('renders the app title', () => {
    setActivePinia(createPinia())
    const wrapper = mount(HomeView)
    expect(wrapper.text()).toContain('Eagle Coach Tracker')
  })
})