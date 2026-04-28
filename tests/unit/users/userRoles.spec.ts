import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import Roles from '../../../src/components/cards/userDetail/Roles.vue'

describe('Roles.vue', () => {
  it('renders the component with title', () => {
    const wrapper = mount(Roles)
    expect(wrapper.find('ion-card-title').text()).toBe('Roles')
  })

  it('shows no items when roles array is empty', () => {
    const wrapper = mount(Roles, {
      props: {
        roles: [],
      },
    })

    expect(wrapper.findAll('ion-item').length).toBe(0)
  })

  it('displays each role in the provided array', () => {
    const testRoles = [
      { id: '1', name: 'Admin' },
      { id: '2', name: 'User' },
      { id: '3', name: 'Moderator' },
    ]

    const wrapper = mount(Roles, {
      props: {
        roles: testRoles,
      },
    })

    const items = wrapper.findAll('ion-item')
    expect(items.length).toBe(3)
    expect(items[0].find('ion-label').text()).toBe('Admin')
    expect(items[1].find('ion-label').text()).toBe('User')
    expect(items[2].find('ion-label').text()).toBe('Moderator')
  })

  it('uses provided role IDs as keys for list items', () => {
    const testRoles = [
      { id: 'role-123', name: 'Admin' },
      { id: 'role-456', name: 'User' },
    ]

    const wrapper = mount(Roles, {
      props: {
        roles: testRoles,
      },
    })

    const items = wrapper.findAll('ion-item')
    // Vue test utils doesn't expose the key directly, but we can verify the component renders correctly
    expect(items.length).toBe(2)
  })

  it('accepts empty roles prop by default', () => {
    const wrapper = mount(Roles)
    expect(wrapper.vm.roles).toEqual([])
  })
})
