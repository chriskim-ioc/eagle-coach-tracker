// Tests for PublicShell component - ensures no links are rendered.
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PublicShell from './PublicShell.vue'

describe('PublicShell', () => {
  it('renders header with app name', () => {
    const wrapper = mount(PublicShell, {
      slots: {
        default: '<div>Test content</div>',
      },
    })
    
    expect(wrapper.text()).toContain('Eagle Coach Tracker')
    expect(wrapper.text()).toContain('Eagle Scout Rank Tracker')
  })

  it('renders slot content', () => {
    const wrapper = mount(PublicShell, {
      slots: {
        default: '<div>Test content</div>',
      },
    })
    
    expect(wrapper.text()).toContain('Test content')
  })

  it('contains no anchor tags', () => {
    const wrapper = mount(PublicShell, {
      slots: {
        default: '<div>Test content</div>',
      },
    })
    
    const anchors = wrapper.findAll('a')
    expect(anchors).toHaveLength(0)
  })

  it('contains no RouterLink components', () => {
    const wrapper = mount(PublicShell, {
      slots: {
        default: '<div>Test content</div>',
      },
    })
    
    // RouterLink renders as <a> tags, so if we have no <a> tags, we have no RouterLinks
    const routerLinks = wrapper.findAllComponents({ name: 'RouterLink' })
    expect(routerLinks).toHaveLength(0)
  })
})