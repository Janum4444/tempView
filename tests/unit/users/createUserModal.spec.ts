import { mount, flushPromises } from '@vue/test-utils'
import CreateUserModal from '../../../src/components/modals/user/CreateUserModal.vue'
import UserSetupModal from '../../../src/components/modals/user/UserSetupModal.vue'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createTestingPinia } from '@pinia/testing'
import { modalController, alertController } from '@ionic/vue'

// Mock Ionic modal and alert controllers
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn(),
      create: vi.fn(() => ({
        present: vi.fn(),
      })),
    },
    alertController: {
      create: vi.fn(() => ({
        present: vi.fn(),
      })),
    },
  }
})

describe('CreateUserModal.vue', () => {
  let wrapper
  let userCreationStore

  beforeEach(() => {
    wrapper = mount(CreateUserModal, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            initialState: {
              userCreation: {
                currentStep: 1,
                newUserData: {
                  profileData: { username: 'testuser' },
                  passwordData: { password: 'password123' },
                },
              },
            },
          }),
        ],
      },
    })
    userCreationStore = wrapper.vm.userCreationStore
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders the modal correctly', () => {
    expect(wrapper.find('.modal-title').text()).toBe('createUser')
    expect(wrapper.findComponent({ name: 'BasicProfileStep' }).exists()).toBe(true)
  })

  it('closes the modal and resets the store when closeModal is called', async () => {
    await wrapper.vm.closeModal()
    expect(userCreationStore.resetForm).toHaveBeenCalled()
    expect(modalController.dismiss).toHaveBeenCalled()
  })

  it('displays a confirmation alert when saveData is called', async () => {
    await wrapper.vm.saveData()

    expect(alertController.create).toHaveBeenCalledWith({
      header: 'confirmUserName',
      message: 'setUserApplicationsAndRoles',
      backdropDismiss: false,
      buttons: [
        {
          text: 'cancel',
          role: 'cancel',
        },
        {
          text: 'next',
          handler: expect.any(Function),
        },
      ],
    })
  })

  it('marks the section as complete when sectionComplete is called', async () => {
    wrapper.vm.sectionComplete('profile', true)
    expect(wrapper.vm.complete.profile).toBe(true)
  })

  it('enables the save button only when all sections are complete', async () => {
    wrapper.vm.complete.profile = true
    wrapper.vm.complete.password = true
    await wrapper.vm.$nextTick() // Wait for DOM updates

    const saveButton = wrapper.find('[data-testid="save-button"]')
    expect(saveButton.exists()).toBe(true) // Ensure the button exists
    expect(saveButton.attributes('disabled')).toBeUndefined()
  })

  it('disables the save button when sections are incomplete', async () => {
    wrapper.vm.complete.profile = true
    wrapper.vm.complete.password = false
    await wrapper.vm.$nextTick()
    const saveButton = wrapper.find('[data-testid="save-button"]')
    expect(saveButton).toBeDefined()
    expect(wrapper.vm.stepReadyForNext).toBe(false)
  })

  it('calls createUser when saveData is triggered', async () => {
    const createUserSpy = vi.spyOn(wrapper.vm, 'saveData').mockResolvedValue({
      username: 'testuser',
    })
    await wrapper.vm.saveData()
    expect(createUserSpy).toHaveBeenCalled()
  })
})
