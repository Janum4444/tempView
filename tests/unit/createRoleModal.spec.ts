import { mount } from '@vue/test-utils'
import CreateRoleModal from '../../src/components/modals/role/CreateRoleModal.vue'
import { IonContent, IonButton, IonFooter, IonToolbar, modalController } from '@ionic/vue'
// Make sure RoleApplications.vue exists in the same directory or update the path accordingly
import RoleApplications from '../../src/components/modals/role/RoleApplications.vue'
import RolePermissions from '../../src/components/modals/role/RolePermissions.vue'
import RoleGroupOrg from '../../src/components/modals/role/RoleGroupOrg.vue'
import StepperModalHeader from '../../src/components/shared/StepperModalHeader.vue'
import { ProfileStepperStep } from '../../src/common/ProfileStepperStep.ts'
import { expect, describe, test, vi, beforeEach, afterEach } from 'vitest'
import i18n from '../../src/locale/i18n'

describe('CreateRoleModal.vue', () => {
  let wrapper

  beforeEach(() => {
    // Add this line to mock the modalController
    modalController.dismiss = vi.fn().mockResolvedValue(undefined)

    wrapper = mount(CreateRoleModal, {
      global: {
        components: {
          IonContent,
          IonButton,
          IonFooter,
          IonToolbar,
          StepperModalHeader,
          RoleApplications,
          RolePermissions,
          RoleGroupOrg,
        },
        mocks: {
          $t: (msg) => msg,
          modalController, // This stays the same
        },
      },
    })
  })

  afterEach(() => {
    // Add this to clean up mocks
    vi.restoreAllMocks()
    wrapper.unmount()
  })

  test('renders the stepper header with correct props', () => {
    const stepperHeader = wrapper.findComponent(StepperModalHeader)
    expect(stepperHeader.exists()).toBe(true)
    expect(stepperHeader.props('title')).toBe('createRole')
    expect(stepperHeader.props('steps')).toEqual([
      { label: 'roleNameApplication' },
      { label: 'permissions' },
      { label: 'applyGroupsOrgs' },
    ])
    expect(stepperHeader.props('currentStep')).toBe(ProfileStepperStep.START)
  })

  test('renders RoleApplications component when currentStep is START', () => {
    expect(wrapper.vm.currentStep).toBe(ProfileStepperStep.START)
    expect(wrapper.findComponent(RoleApplications).exists()).toBe(true)
    expect(wrapper.findComponent(RolePermissions).exists()).toBe(false)
    expect(wrapper.findComponent(RoleGroupOrg).exists()).toBe(false)
  })

  test('renders RolePermissions component when currentStep is APPLICATION', async () => {
    await wrapper.setData({ currentStep: ProfileStepperStep.APPLICATIONS })

    expect(wrapper.findComponent(RoleApplications).exists()).toBe(false)
    expect(wrapper.findComponent(RolePermissions).exists()).toBe(true)
    expect(wrapper.findComponent(RoleGroupOrg).exists()).toBe(false)
  })

  test('renders RoleGroupOrg component when currentStep is REVIEW', async () => {
    await wrapper.setData({ currentStep: ProfileStepperStep.REVIEW })

    expect(wrapper.findComponent(RoleApplications).exists()).toBe(false)
    expect(wrapper.findComponent(RolePermissions).exists()).toBe(false)
    expect(wrapper.findComponent(RoleGroupOrg).exists()).toBe(true)
  })

  test('changes currentStep when handleNext is called', async () => {
    expect(wrapper.vm.currentStep).toBe(ProfileStepperStep.START)

    await wrapper.vm.handleNext()
    expect(wrapper.vm.currentStep).toBe(ProfileStepperStep.APPLICATIONS)

    await wrapper.vm.handleNext()
    expect(wrapper.vm.currentStep).toBe(ProfileStepperStep.REVIEW)

    // Should not go beyond REVIEW step
    await wrapper.vm.handleNext()
    expect(wrapper.vm.currentStep).toBe(ProfileStepperStep.REVIEW)
  })

  test('updates selectionMade when handleSelectionStatus is called', async () => {
    expect(wrapper.vm.selectionMade).toBe(false)

    await wrapper.vm.handleSelectionStatus(true)
    expect(wrapper.vm.selectionMade).toBe(true)

    await wrapper.vm.handleSelectionStatus(false)
    expect(wrapper.vm.selectionMade).toBe(false)
  })

  test('disables buttons correctly based on currentStep and selectionMade', async () => {
    await wrapper.setData({
      currentStep: ProfileStepperStep.START,
      nextStatus: true,
      roleName: 'Test Role', // Required for isFirstStepValid
    })
    // At START step
    const nextButton = wrapper
      .findAllComponents(IonButton)
      .filter((btn) => btn.text() === 'continueToPermissions')[0]
    expect(nextButton).toBeDefined()
    expect(nextButton.props('disabled')).toBe(false)

    await wrapper.setData({
      currentStep: ProfileStepperStep.REVIEW,
      selectionMade: false,
    })
    // Move to REVIEW step with no selection
    const reviewButtons = wrapper.findAllComponents(IonButton)
    const saveCloseButton = reviewButtons.filter((btn) => btn.text() === 'saveClose')[0]
    const assignNowButton = reviewButtons.filter((btn) => btn.text() === 'assignNow')[0]

    expect(saveCloseButton.props('disabled')).toBe(true)
    expect(assignNowButton.props('disabled')).toBe(true)

    // With selection made
    await wrapper.setData({ selectionMade: true })
    expect(saveCloseButton.props('disabled')).toBe(false)
    expect(assignNowButton.props('disabled')).toBe(false)
  })
})
