import { flushPromises, mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import ApplicationCard from '../../../src/components/cards/ApplicationCard.vue'

describe('ApplicationCard.vue', () => {
  const mockApplications = [
    {
      id: 'app1',
      displayName: 'App One',
      added: false,
      icon: 'icon-app1',
    },
    {
      id: 'app2',
      displayName: 'App Two',
      added: true,
      icon: 'icon-app2',
    },
  ]
  const mockSelected = ['app2']

  it('renders the component and subtitle', async () => {
    const wrapper = mount(ApplicationCard, {
      props: {
        applications: mockApplications,
        selectedApplications: mockSelected,
        subtitle: 'Test subtitle',
      },
      global: {
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
    await flushPromises() // Ensure all promises are resolved before assertions
    expect(wrapper.text()).toContain('applications')
    expect(wrapper.text()).toContain('Test subtitle')
    expect(wrapper.findAllComponents('ion-col').length).toBe(2)
  })

  it('passes correct props to ApplicationSelectionItem', () => {
    const wrapper = mount(ApplicationCard, {
      props: {
        applications: mockApplications,
        selectedApplications: mockSelected,
      },
      global: {
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
    const items = wrapper.findAllComponents({ name: 'ApplicationSelectionItem' })
    const checkboxes = wrapper.findAll('ion-checkbox')
    expect(checkboxes.length).toBe(2)
    expect(checkboxes[0].text()).toBe('App One')
  })
})
