import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import ApplicationCard from '../../src/components/cards/ApplicationCard.vue'
import ApplicationSelectionItem from '../../src/components/shared/ApplicationSelectionItem.vue'

describe('ApplicationCard.vue', () => {
  const mockApplications = [
    { id: 'app1', displayName: 'Application 1' },
    { id: 'app2', displayName: 'Application 2' },
    { id: 'app3', displayName: 'Application 3' },
  ]

  const mockSelectedApplications = [{ id: 'app1' }, { id: 'app3' }]

  it('renders the card with the correct title and subtitle', () => {
    const wrapper = mount(ApplicationCard, {
      props: {
        applications: mockApplications,
        selectedApplications: mockSelectedApplications,
        subtitle: 'Select your applications',
      },
    })

    expect(wrapper.find('h4').text()).toBe('applications')
    expect(wrapper.find('.subtitle').text()).toBe('Select your applications')
  })

  it('renders the correct number of ApplicationSelectionItem components', () => {
    const wrapper = mount(ApplicationCard, {
      props: {
        applications: mockApplications,
        selectedApplications: mockSelectedApplications,
      },
    })

    const items = wrapper.findAllComponents(ApplicationSelectionItem)
    expect(items.length).toBe(mockApplications.length)
  })

  it('passes the correct props to ApplicationSelectionItem components', () => {
    const wrapper = mount(ApplicationCard, {
      props: {
        applications: mockApplications,
        selectedApplications: mockSelectedApplications,
      },
    })

    const items = wrapper.findAllComponents(ApplicationSelectionItem)
    items.forEach((item, index) => {
      expect(item.props('label')).toBe(mockApplications[index].displayName)
      expect(item.props('id')).toBe(mockApplications[index].id)
      expect(item.props('checked')).toBe(
        mockSelectedApplications.some(selectedApp => selectedApp.id === mockApplications[index].id)
      )
    })
  })

  it('emits checkedChange event when an application is selected or deselected', async () => {
    const applications = [
      { id: 'app1', displayName: 'Application 1', added: true },
      { id: 'app2', displayName: 'Application 2', added: false },
    ]
    const wrapper = mount(ApplicationCard, {
      props: {
        applications,
        selectedApplications: ['app1'],
      },
      global: {
        components: {
          ApplicationSelectionItem,
        },
      },
    })

    // Find the first ApplicationSelectionItem component
    const firstItem = wrapper.findComponent(ApplicationSelectionItem)

    // Simulate the child emitting the event
    await firstItem.vm.$emit('checkedChange', 'app1', false)

    // Wait for Vue to process any pending updates
    await wrapper.vm.$nextTick()

    // Now test if parent emitted its own event
    const emitted = wrapper.emitted('checkedChange')
    expect(emitted).toBeTruthy()
    expect(emitted![0][0]).toEqual([
      { id: 'app1', displayName: 'Application 1', added: false },
      { id: 'app2', displayName: 'Application 2', added: false },
    ])
  })
})
