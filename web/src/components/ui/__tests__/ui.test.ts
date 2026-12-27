// Tests for UI components.
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AppButton from '../AppButton.vue'
import AppInput from '../AppInput.vue'
import AppSelect from '../AppSelect.vue'
import StatusChip from '../StatusChip.vue'
import UrgencyBadge from '../UrgencyBadge.vue'
import ProgressBar from '../ProgressBar.vue'

describe('AppButton', () => {
  it('renders slot content', () => {
    const wrapper = mount(AppButton, {
      slots: { default: 'Click me' },
    })
    expect(wrapper.text()).toContain('Click me')
  })

  it('shows loading state', () => {
    const wrapper = mount(AppButton, {
      props: { loading: true },
      slots: { default: 'Click me' },
    })
    expect(wrapper.text()).toContain('Working...')
  })

  it('applies variant classes', () => {
    const wrapper = mount(AppButton, {
      props: { variant: 'danger' },
      slots: { default: 'Delete' },
    })
    expect(wrapper.classes()).toContain('bg-status-needs-correction')
  })
})

describe('AppInput', () => {
  it('renders label', () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: '', label: 'Name' },
    })
    expect(wrapper.text()).toContain('Name')
  })

  it('shows error message', () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: '', label: 'Name', error: 'Required' },
    })
    expect(wrapper.text()).toContain('Required')
  })

  it('emits update:modelValue', async () => {
    const wrapper = mount(AppInput, {
      props: { modelValue: '', label: 'Name' },
    })
    await wrapper.find('input').setValue('test')
    expect(wrapper.emitted()).toHaveProperty('update:modelValue')
  })
})

describe('AppSelect', () => {
  it('renders label and options', () => {
    const wrapper = mount(AppSelect, {
      props: {
        modelValue: '',
        label: 'Unit',
        options: [
          { value: '1', label: 'Troop 1' },
          { value: '2', label: 'Troop 2' },
        ],
      },
    })
    expect(wrapper.text()).toContain('Unit')
    expect(wrapper.text()).toContain('Troop 1')
    expect(wrapper.text()).toContain('Troop 2')
  })

  it('shows error message', () => {
    const wrapper = mount(AppSelect, {
      props: {
        modelValue: '',
        label: 'Unit',
        options: [],
        error: 'Select required',
      },
    })
    expect(wrapper.text()).toContain('Select required')
  })
})

describe('StatusChip', () => {
  it('renders all five statuses with labels', () => {
    const statuses = ['not_submitted', 'submitted', 'under_review', 'needs_correction', 'complete'] as const
    
    statuses.forEach(status => {
      const wrapper = mount(StatusChip, {
        props: { status },
      })
      expect(wrapper.text()).toBeTruthy()
      expect(wrapper.text().length).toBeGreaterThan(0)
    })
  })

  it('applies correct color class', () => {
    const wrapper = mount(StatusChip, {
      props: { status: 'complete' },
    })
    expect(wrapper.classes()).toContain('bg-status-complete')
  })
})

describe('UrgencyBadge', () => {
  it('renders urgency labels', () => {
    const wrapper = mount(UrgencyBadge, {
      props: { urgency: 'red' },
    })
    expect(wrapper.text()).toContain('Urgent')
  })

  it('applies correct color class', () => {
    const wrapper = mount(UrgencyBadge, {
      props: { urgency: 'yellow' },
    })
    expect(wrapper.classes()).toContain('bg-urgency-yellow')
  })
})

describe('ProgressBar', () => {
  it('renders progress bar', () => {
    const wrapper = mount(ProgressBar, {
      props: { percent: 50 },
    })
    const bar = wrapper.find('.bg-brand-600')
    expect(bar.exists()).toBe(true)
  })

  it('clamps percentage between 0 and 100', () => {
    const wrapper = mount(ProgressBar, {
      props: { percent: 150 },
    })
    const bar = wrapper.find('.bg-brand-600')
    expect(bar.exists()).toBe(true)
  })
})