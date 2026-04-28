import { mount } from '@vue/test-utils'
import RoleGroupOrg from '../../src/components/modals/role/RoleGroupOrg.vue'
import CustomRoleSelect from '../../src/components/modals/role/CustomRoleSelect.vue'
import {
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonItem,
  IonCheckbox,
} from '@ionic/vue'
import { describe, expect, test, vi } from 'vitest'

describe('RoleGroupOrg.vue', () => {
  const mountWrapper = () =>
    mount(RoleGroupOrg, {
      global: {
        components: {
          IonCardTitle,
          IonCardSubtitle,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonItem,
          IonCheckbox,
          CustomRoleSelect,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })

  test('renders titles and CustomRoleSelect components', () => {
    const wrapper = mountWrapper()
    expect(wrapper.find('ion-card-title').text()).toBe('selectGroupsOrgs')
    expect(wrapper.find('ion-card-subtitle').text()).toBe('selectGroupsOrgsMsg')

    const selects = wrapper.findAllComponents(CustomRoleSelect)
    expect(selects.length).toBe(2)
    expect(selects[0].props('name')).toBe('Groups')
    expect(selects[1].props('name')).toBe('Organizations')
  })

  test('displays empty messages when no groups/organizations selected', () => {
    const wrapper = mountWrapper()
    const messages = wrapper.findAll('.empty-msg')
    expect(messages.length).toBe(2)
    expect(messages[0].text()).toContain('youHaventSelected')
    expect(messages[1].text()).toContain('youHaventSelected')
  })

  test('updates groups selection when handleGroupsEmited is called', async () => {
    const wrapper = mountWrapper()
    const sampleUpdate = [
      { id: 1, added: true, label: 'Employee Write Permission' },
      { id: 2, added: false, label: 'Profile Write Permission' },
    ]

    wrapper.vm.handleGroupsEmited(sampleUpdate)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.groups).toEqual(sampleUpdate)
    expect(wrapper.vm.selectedGroupsAdded.length).toBe(1)
  })

  test('updates organizations selection when handleOrganizationsEmited is called', async () => {
    const wrapper = mountWrapper()
    const orgUpdate = [
      { id: 1, added: false, label: 'Org 1' },
      { id: 2, added: true, label: 'Org 2' },
    ]

    wrapper.vm.handleOrganizationsEmited(orgUpdate)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.organizations).toEqual(orgUpdate)
    expect(wrapper.vm.selectedGOrganizationsAdded.length).toBe(1)
  })

  test('removes group from selection when removeItemGroup is called', async () => {
    const wrapper = mountWrapper()

    wrapper.setData({
      groups: [
        { id: 1, added: true, label: 'Group 1' },
        { id: 2, added: false, label: 'Group 2' },
      ],
    })
    await wrapper.vm.$nextTick()

    // Act
    wrapper.vm.removeItemGroup({}, 1)
    await wrapper.vm.$nextTick()

    // Assert
    expect(wrapper.vm.groups[0].added).toBe(false)
  })

  test('removes organization from selection when removeItemOrganization is called', async () => {
    const wrapper = mountWrapper()

    wrapper.setData({
      organizations: [
        { id: 1, added: true, label: 'Org 1' },
        { id: 2, added: false, label: 'Org 2' },
      ],
    })
    await wrapper.vm.$nextTick()

    wrapper.vm.removeItemOrganization({}, 1)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.organizations[0].added).toBe(false)
  })

  test('emits selection-status when any selection changes', async () => {
    const wrapper = mountWrapper()

    wrapper.setData({
      groups: [
        { id: 1, added: true, label: 'Group 1' },
        { id: 2, added: false, label: 'Group 2' },
      ],
      organizations: [
        { id: 1, added: true, label: 'Org 1' },
        { id: 2, added: false, label: 'Org 2' },
      ],
    })

    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('selection-status')).toBeTruthy()
  })
})
