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
  IonSearchbar,
} from '@ionic/vue'
import { expect, test, describe, vi } from 'vitest'

describe('RoleGroupOrg.vue', () => {
  test('renders component with correct title and structure', () => {
    const wrapper = mount(RoleGroupOrg, {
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
          IonSearchbar,
          CustomRoleSelect,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })

    // Check title and subtitle
    expect(wrapper.find('ion-card-title').text()).toBe('selectGroupsOrgs')
    expect(wrapper.find('ion-card-subtitle').text()).toBe('selectGroupsOrgsMsg')

    // Verify both CustomRoleSelect components are rendered
    const customSelects = wrapper.findAllComponents(CustomRoleSelect)
    expect(customSelects.length).toBe(2)
    expect(customSelects[0].props('name')).toBe('Groups')
    expect(customSelects[1].props('name')).toBe('Organizations')

    // Verify both selection boxes are rendered
    const selectedBoxes = wrapper.findAll('.selected-box')
    expect(selectedBoxes.length).toBe(2)
    expect(selectedBoxes[0].find('.header span').text()).toBe('groupName')
    expect(selectedBoxes[1].find('.header span').text()).toBe('organizationName')
  })

  test('displays empty state messages when no selections made', () => {
    const wrapper = mount(RoleGroupOrg, {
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
          IonSearchbar,
          CustomRoleSelect,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })

    // Check empty state messages
    const emptyMessages = wrapper.findAll('.empty-msg')
    expect(emptyMessages.length).toBe(2)
    expect(emptyMessages[0].text()).toContain('youHaventSelected')
    expect(emptyMessages[0].text()).toContain('useSearchFind')
    expect(emptyMessages[0].find('b').text()).toBe('groups')
  })
})
