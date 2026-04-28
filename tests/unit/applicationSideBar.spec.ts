import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import ApplicationSideBar from '@/components/shared/ApplicationSideBar.vue'

describe('ApplicationSideBar.vue', () => {
  const applicationSteps = [
    { id: 'step1', name: 'Step 1', complete: false },
    { id: 'step2', name: 'Step 2', complete: true },
    { id: 'step3', name: 'Step 3', complete: false },
  ]

  it('renders the correct number of steps', () => {
    const wrapper = mount(ApplicationSideBar, {
      props: {
        activeStep: 'step1',
        applicationSteps,
      },
    })

    const items = wrapper.findAll('.item')
    expect(items.length).toBe(applicationSteps.length)
  })

  it('applies the "selected-item" class to the active step', () => {
    const wrapper = mount(ApplicationSideBar, {
      props: {
        activeStep: 'step2',
        applicationSteps,
      },
    })

    const selectedItem = wrapper.find('.item.selected-item')
    expect(selectedItem.exists()).toBe(true)
    expect(selectedItem.text()).toContain('Step 2')
  })

  it('does not apply the "selected-item" class to inactive steps', () => {
    const wrapper = mount(ApplicationSideBar, {
      props: {
        activeStep: 'step1',
        applicationSteps,
      },
    })

    const inactiveItems = wrapper.findAll('.item:not(.selected-item)')
    expect(inactiveItems.length).toBe(applicationSteps.length - 1)
    inactiveItems.forEach((item) => {
      expect(item.text()).not.toContain('Step 1')
    })
  })

  it('renders step names correctly', () => {
    const wrapper = mount(ApplicationSideBar, {
      props: {
        activeStep: 'step1',
        applicationSteps,
      },
    })

    applicationSteps.forEach((step, index) => {
      expect(wrapper.findAll('.item').at(index)?.text()).toContain(step.name)
    })
  })
})
