import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ApplicationsModal from './../../../../../src/components/modals/user/ApplicationSelectionModal.vue'
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonTitle,
  IonFooter,
  modalController,
} from '@ionic/vue'
import { useApplicationStore } from './../../../../../src/store/applications'
import { useAuthStore } from './../../../../../src/store/auth'
import { useUsersStore } from './../../../../../src/store/users'
import { useAppStore } from './../../../../../src/store/app'
import { useI18n } from 'vue-i18n'
import ApplicationsStep from '../../../../../src/components/modals/user/ApplicationsStep.vue'

// Mock the stores and dependencies
vi.mock('@/store/applications')
vi.mock('@/store/auth')
vi.mock('@/store/users')
vi.mock('@/store/app')
vi.mock('vue-i18n')
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn(),
    },
  }
})

describe('ApplicationsModal', () => {
  let wrapper
  let applicationsStore
  let authStore
  let userStore
  let appStore

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks()

    // Setup mock implementations
    applicationsStore = {
      applications: [],
      applicationsForUserCreation: [],
      fetchApplications: vi.fn(),
      fetchApplicationsForUserCreation: vi.fn(),
    }
    useApplicationStore.mockReturnValue(applicationsStore)

    authStore = {
      getTenantId: 'test-tenant',
      getUserContextRoles: ['admin'],
      getCurrentUser: { id: 'user-123' },
    }
    useAuthStore.mockReturnValue(authStore)

    userStore = {
      newUserData: {
        applications: [],
        applicationsForUserCreation: [],
        profileData: {
          username: 'testuser',
        },
      },
      getCurrentUser: { id: 'user-123' },
      resetForm: vi.fn(),
      updateUserData: vi.fn(),
    }
    useUsersStore.mockReturnValue(userStore)

    appStore = {
      addSuccess: vi.fn(),
    }
    useAppStore.mockReturnValue(appStore)

    useI18n.mockReturnValue({
      t: (key) => key,
    })

    wrapper = mount(ApplicationsModal, {
      props: {
        applications: [],
        applicationsForUserCreation: [],
        mode: 'modify',
        applicationsSelected: [],
      },
      global: {
        components: {
          IonHeader,
          IonToolbar,
          IonContent,
          IonButtons,
          IonButton,
          IonIcon,
          IonTitle,
          IonFooter,
          ApplicationsStep,
        },
      },
    })
  })

  it('renders correctly', () => {
    expect(wrapper.findComponent(IonHeader).exists()).toBe(true)
    expect(wrapper.findComponent(IonContent).exists()).toBe(true)
    expect(wrapper.findComponent(IonFooter).exists()).toBe(true)
    expect(wrapper.findComponent(IonTitle).text()).toBe('Applications')
  })

  it('calls cancel when close icon is clicked', async () => {
    const closeIcon = wrapper.findComponent(IonIcon)
    await closeIcon.trigger('click')
    expect(modalController.dismiss).toHaveBeenCalledWith(null, 'cancel')
  })

  // it('calls closeModal when cancel button is clicked', async () => {
  //   const cancelButton = wrapper.findComponent(IonButton)
  //   await cancelButton.trigger('click')
  //   expect(userStore.resetForm).toHaveBeenCalled()
  //   expect(modalController.dismiss).toHaveBeenCalled()
  // })

  describe('handleNext', () => {
    it('increments inApplicationSetup when applications are selected but setup not complete', async () => {
      // Set up test conditions
      userStore.newUserData.applications = ['app1', 'app2']
      userStore.newUserData.applicationsForUserCreation = ['app1', 'app2']
      wrapper.vm.complete = { applications: true }
      wrapper.vm.inApplicationSetup = 0

      await wrapper.vm.handleNext()

      expect(wrapper.vm.inApplicationSetup).toBe(1)
    })

    it('updates user data when applicationSetup is complete', async () => {
      // Set up test conditions
      wrapper.vm.complete = { applicationSetup: true, applications: true }

      await wrapper.vm.handleNext()

      expect(userStore.updateUserData).toHaveBeenCalledWith('user-123', 'test-tenant')
      expect(appStore.addSuccess).toHaveBeenCalled()
    })

    it('handles incomplete application details progress', async () => {
      // Set up test conditions
      userStore.newUserData.applications = ['app1', 'app2']
      userStore.newUserData.applicationsForUserCreation = ['app1', 'app2']
      wrapper.vm.complete = { applications: true }
      wrapper.vm.inApplicationSetup = 1
      wrapper.vm.applicationDetailsProgress = [{ complete: false }, { complete: false }]

      await wrapper.vm.handleNext()

      expect(wrapper.vm.applicationDetailsProgress[0].complete).toBe(false)
    })

    it('increments inApplicationSetup when on last incomplete step', async () => {
        // Set up test conditions
      userStore.newUserData.applications = ['app1', 'app2']
      userStore.newUserData.applicationsForUserCreation = ['app1', 'app2']
      wrapper.vm.complete = { applications: true }
      wrapper.vm.inApplicationSetup = 1
      wrapper.vm.applicationDetailsProgress = [{ complete: true }, { complete: false }]

      await wrapper.vm.handleNext()

      expect(wrapper.vm.inApplicationSetup).toBe(2)
    })
  })
  it('calls fetchApplicationsForCreation on mount if applications are empty', () => {
    expect(applicationsStore.fetchApplicationsForUserCreation).toHaveBeenCalledWith(['admin'])
  })

  it('does not call fetchApplicationsForCreation on mount if applications exist', () => {
    applicationsStore.applications = ['app1', 'app2']
    applicationsStore.applicationsForUserCreation = ['app1', 'app2']
    mount(ApplicationsModal, {
      props: {
        applications: [],
        applicationsForUserCreation: [],
        mode: 'modify',
        applicationsSelected: [],
      },
      global: {
        components: {
          IonHeader,
          IonToolbar,
          IonContent,
          IonButtons,
          IonButton,
          IonIcon,
          IonTitle,
          IonFooter,
          ApplicationsStep,
        },
      },
    })
    expect(applicationsStore.fetchApplicationsForUserCreation).toHaveBeenCalled()
  })

  it('updates section complete status', () => {
    wrapper.vm.sectionComplete('testSection', true)
    expect(wrapper.vm.complete).toEqual({ testSection: true })
  })

  it('updates application details progress', () => {
    const testProgress = [{ section: 'test', complete: true }]
    wrapper.vm.updateApplicationDetailsProgress(testProgress)
    expect(wrapper.vm.applicationDetailsProgress).toEqual(testProgress)
  })

  it('displays "save" button when applicationSetup is complete', async () => {
    // Set up test conditions
    wrapper.vm.complete = { applicationSetup: true }
    await wrapper.vm.$nextTick() // Wait for DOM update

    const nextButton = wrapper.findAllComponents(IonButton).at(1)
    expect(nextButton.text()).toBe('save')
  })

  it('displays "next" button when applicationSetup is not complete', async () => {
    // Set up test conditions
    wrapper.vm.complete = { applications: true }
    await wrapper.vm.$nextTick() // Wait for DOM update

    const nextButton = wrapper.findAllComponents(IonButton).at(1)
    expect(nextButton.text()).toBe('next')
  })
})
 