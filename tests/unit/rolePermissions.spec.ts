import { mount } from '@vue/test-utils'
import RolePermissions from '../../src/components/modals/role/RolePermissions.vue'
import {
  IonPage,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonCheckbox,
  IonSearchbar,
  IonItem,
  IonList,
} from '@ionic/vue'
import { expect, test, describe, beforeEach } from 'vitest'

describe('RolePermissions.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = mount(RolePermissions, {
      global: {
        components: {
          IonPage,
          IonCardTitle,
          IonCardSubtitle,
          IonCardContent,
          IonCheckbox,
          IonSearchbar,
          IonItem,
          IonList,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })
  })

  test('renders component with correct title and structure', () => {
    // Check title and subtitle
    expect(wrapper.find('ion-card-title').text()).toBe('selectPermissions')
    expect(wrapper.find('ion-card-subtitle').text()).toBe(
      'selectedPermissionsAppliedAssignedUsersMsg'
    )

    // Verify search bar exists
    expect(wrapper.findComponent(IonSearchbar).exists()).toBe(true)

    // Verify all permissions checkbox exists
    expect(wrapper.findComponent(IonCheckbox).exists()).toBe(true)
    expect(wrapper.findComponent(IonCheckbox).text()).toContain('allPermissions')

    // Verify initial permissions are rendered
    const checkboxes = wrapper.findAllComponents(IonCheckbox)
    expect(checkboxes.length).toBe(9) // 8 permissions + select all checkbox
  })

  test('toggles all permissions when select all checkbox is clicked', async () => {
    const selectAllCheckbox = wrapper.findComponent(IonCheckbox)

    // Initially not checked
    expect(selectAllCheckbox.vm.modelValue).toBe(false)

    // Click select all
    await selectAllCheckbox.vm.$emit('ionChange', { detail: { checked: true } })

    // Verify all permissions are selected
    const permissionCheckboxes = wrapper.findAllComponents(IonCheckbox)
    permissionCheckboxes.slice(1).forEach((checkbox) => {
      expect(checkbox.vm.modelValue).toBe(true)
    })

    // Unselect all
    await selectAllCheckbox.vm.$emit('ionChange', { detail: { checked: false } })

    // Verify all permissions are unselected
    permissionCheckboxes.slice(1).forEach((checkbox) => {
      expect(checkbox.vm.modelValue).toBe(false)
    })
  })

  test('filters permissions based on search input', async () => {
    const searchBar = wrapper.findComponent(IonSearchbar)

    // Search for "write"
    await searchBar.vm.$emit('ionInput', { target: { value: 'write' } })

    // Verify filtered results
    const visibleCheckboxes = wrapper.findAllComponents(IonCheckbox)
    expect(visibleCheckboxes.length).toBe(5) // 4 write permissions + select all checkbox

    // Search for non-existent term
    await searchBar.vm.$emit('ionInput', { target: { value: 'xyz' } })
    expect(wrapper.findAllComponents(IonCheckbox).length).toBe(1) // Only select all checkbox remains

    // Clear search
    await searchBar.vm.$emit('ionInput', { target: { value: '' } })
    expect(wrapper.findAllComponents(IonCheckbox).length).toBe(9) // All permissions + select all checkbox
  })
})
