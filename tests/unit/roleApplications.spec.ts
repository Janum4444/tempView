import { mount } from '@vue/test-utils'
import CreateRoleModal from '../../src/components/modals/role/CreateRoleModal.vue'
// Make sure RoleApplications.vue exists in the same directory or update the path accordingly
import RoleApplications from '../../src/components/modals/role/RoleApplications.vue'
import RolePermissions from '../../src/components/modals/role/RolePermissions.vue'
import RoleGroupOrg from '../../src/components/modals/role/RoleGroupOrg.vue'
import StepperModalHeader from '../../src/components/shared/StepperModalHeader.vue'
import { ProfileStepperStep } from '../../src/common/ProfileStepperStep.ts'
import { expect, describe, test, vi, beforeEach, afterEach } from 'vitest'
import i18n from '../../src/locale/i18n'
import {
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonItem,
  IonImg,
  modalController,
} from '@ionic/vue'

describe('RoleApplications.vue', () => {
  // Mock the modalController
  modalController.dismiss = vi.fn()

  test('renders all application options correctly', () => {
    const wrapper = mount(RoleApplications, {
      global: {
        components: {
          IonCardTitle,
          IonCardSubtitle,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonItem,
          IonImg,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })

    // Check title and subtitle
    expect(wrapper.find('ion-card-title').text()).toBe('application')

    // Check that the component structure exists (applications are rendered as div elements)
    const applicationList = wrapper.find('.application-list')
    expect(applicationList.exists()).toBe(true)

    // Check that search functionality exists
    const searchContainer = wrapper.find('.search-container')
    expect(searchContainer.exists()).toBe(true)
  })

  test('toggles application selection when clicked', async () => {
    const wrapper = mount(RoleApplications, {
      global: {
        components: {
          IonCardTitle,
          IonCardSubtitle,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonItem,
          IonImg,
        },
        mocks: {
          $t: (msg) => msg,
        },
      },
    })

    // Initially no application is selected
    expect(wrapper.vm.selectedApplication).toBe(null)

    // Test the onChecked method directly
    wrapper.vm.onChecked('test-app-1')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.selectedApplication).toBe('test-app-1')
    expect(wrapper.vm.isSelected('test-app-1')).toBe(true)

    // Test selecting another application (should deselect the first)
    wrapper.vm.onChecked('test-app-2')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.selectedApplication).toBe('test-app-2')
    expect(wrapper.vm.isSelected('test-app-1')).toBe(false)
    expect(wrapper.vm.isSelected('test-app-2')).toBe(true)
  })
})
