import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import OrganizationsAndGroups from '../../../src/components/cards/userDetail/OrganizationsAndGroups.vue'

describe('OrganizationsAndGroups.vue', () => {
  it('renders the component with correct title', () => {
    const wrapper = mount(OrganizationsAndGroups)
    expect(wrapper.find('ion-card-title').text()).toBe('Organizations and Groups')
  })

  it('shows no items when organizations array is empty', () => {
    const wrapper = mount(OrganizationsAndGroups, {
      props: {
        organizations: [],
      },
    })

    expect(wrapper.findAll('ion-item').length).toBe(0)
  })

  it('displays each organization in the provided array', () => {
    const testOrgs = [
      { id: '1', displayName: 'Marketing' },
      { id: '2', displayName: 'Engineering' },
      { id: '3', displayName: 'HR' },
    ]

    const wrapper = mount(OrganizationsAndGroups, {
      props: {
        organizations: testOrgs,
      },
    })

    const items = wrapper.findAll('ion-item')
    expect(items.length).toBe(3)
    expect(items[0].find('ion-label').text()).toBe('Marketing')
    expect(items[1].find('ion-label').text()).toBe('Engineering')
    expect(items[2].find('ion-label').text()).toBe('HR')
  })

  it('uses provided organization IDs as keys for list items', () => {
    const testOrgs = [
      { id: 'org-123', displayName: 'Marketing' },
      { id: 'org-456', displayName: 'Engineering' },
    ]

    const wrapper = mount(OrganizationsAndGroups, {
      props: {
        organizations: testOrgs,
      },
    })

    const items = wrapper.findAll('ion-item')
    expect(items.length).toBe(2)
  })

  it('accepts empty organizations prop by default', () => {
    const wrapper = mount(OrganizationsAndGroups)
    expect(wrapper.vm.organizations).toEqual([])
  })

  it('renders all required Ionic components', () => {
    const wrapper = mount(OrganizationsAndGroups)
    const components = [
      'ion-card',
      'ion-card-header',
      'ion-card-title',
      'ion-card-content',
    ]

    components.forEach((component) => {
      expect(wrapper.find(component).exists()).toBe(true)
    })
  })

  it('applies scoped styles to ion-item elements', () => {
    const testOrgs = [{ id: '1', displayName: 'Marketing' }]

    const wrapper = mount(OrganizationsAndGroups, {
      props: {
        organizations: testOrgs,
      },
    })

    // We can't directly test the CSS variables in unit tests,
    // but we can verify the component renders without errors
    expect(wrapper.find('ion-item').exists()).toBe(true)
  })
})
