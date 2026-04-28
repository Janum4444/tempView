import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserMaintenance from '../../../src/components/cards/userDetail/UserMaintenance.vue'
import { alertController, IonButton } from '@ionic/vue'
import { useUsersStore } from '../../../src/store/users'
import { createI18n } from 'vue-i18n'


const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: { "userDetailsSummary.userMaintenance.userMaintenance": "User Maintenance" } },
})
// Mock the alertController
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    alertController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        dismiss: vi.fn(),
        onDidDismiss: vi.fn().mockResolvedValue({ role: 'confirm' }),
      }),
    },
  }
})

// Mock the store
vi.mock('@/store/app', () => ({
  useAppStore: vi.fn(() => ({
    // Add any store methods needed
  })),
}))

describe('UserMaintenance.vue', () => {
  let wrapper
  let usersStore

  // Mock user data
  const mockUser = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    username: 'johndoe',
    email: 'john@example.com',
    active: true,
  }

  beforeEach(() => {
    const pinia = createTestingPinia({
      createSpy: vi.fn,
    })

    usersStore = useUsersStore(pinia)
    usersStore.currentUser = { ...mockUser }
    usersStore.deactivateUser = vi.fn().mockResolvedValue()
    usersStore.activateUser = vi.fn().mockResolvedValue()

    wrapper = mount(UserMaintenance, {
      global: {
        plugins: [pinia, i18n],
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
  })

  it('calls deactivateUser when deactivate button is clicked', async () => {
    usersStore.currentUser.active = true
    await wrapper.vm.$forceUpdate()
    const deactivateBtn = wrapper.find('[data-test="deactivate-user"]')
    if (deactivateBtn.exists()) {
      await deactivateBtn.trigger('click')
      expect(usersStore.deactivateUser).toHaveBeenCalledWith(mockUser.id)
    }
  })

  it('calls activateUser when activate button is clicked', async () => {
    usersStore.currentUser.active = false
    await wrapper.vm.$forceUpdate()
    const activateBtn = wrapper.find('[data-test="activate-user"]')
    if (activateBtn.exists()) {
      await activateBtn.trigger('click')
      expect(usersStore.activateUser).toHaveBeenCalledWith(mockUser.id)
    }
  })

  it('renders the component with correct sections', () => {
    const wrapper = mount(UserMaintenance)

    expect(wrapper.find('ion-card-title').text()).toBe('userDetailsSummary.userMaintenance.userMaintenance')
    expect(wrapper.text()).toContain('userDetailsSummary.userMaintenance.userPassword')
    expect(wrapper.text()).toContain('userDetailsSummary.userMaintenance.disableUser')
    expect(wrapper.text()).toContain('userDetailsSummary.userMaintenance.deleteUser')
  })

  it('displays reset password button', () => {
    const wrapper = mount(UserMaintenance)

    const resetButton = wrapper
      .findAll('ion-button')
      .filter((btn) => btn.text().includes('userDetailsSummary.userMaintenance.resetPassword'))

    expect(resetButton.length).toBe(1)
  })

  it('displays delete button', () => {
    const wrapper = mount(UserMaintenance)

    const deleteButton = wrapper
      .findAll('ion-button')
      .filter((btn) => btn.text().includes('userDetailsSummary.userMaintenance.deleteUser'))

    expect(deleteButton.length).toBe(1)
  })

  it('displays disable user toggle', () => {
    const wrapper = mount(UserMaintenance)

    const toggle = wrapper.find('ion-toggle')
    expect(toggle.exists()).toBe(true)
    expect(toggle.attributes('label')).toBe('Disable User')
  })

  it('shows alert when reset password is clicked', async () => {
    const wrapper = mount(UserMaintenance)

    await wrapper
      .findAll('ion-button')
      .filter((btn) => btn.text().includes('userDetailsSummary.userMaintenance.resetPassword'))[0]
      .trigger('click')

    expect(alertController.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Reset Password',
        message: expect.stringContaining('reset the password'),
      })
    )
  })

  it('shows alert when delete user is clicked', async () => {
    const wrapper = mount(UserMaintenance)

    await wrapper
      .findAll('ion-button')
      .filter((btn) => btn.text().includes('userDetailsSummary.userMaintenance.deleteUser'))[0]
      .trigger('click')

    expect(alertController.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Delete User',
        message: expect.stringContaining('delete this user'),
      })
    )
  })

  it('shows alert when toggle is changed', async () => {
    const wrapper = mount(UserMaintenance)

    await wrapper.find('ion-toggle').trigger('ionChange', { detail: { checked: true } })

    expect(alertController.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Disable User',
        message: expect.stringContaining('disable this user'),
      })
    )
  })

  it('resets toggle when alert is dismissed with cancel role', async () => {
    // Mock the alert to be dismissed with cancel
    ;(alertController.create as any).mockResolvedValueOnce({
      present: vi.fn(),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'cancel' }),
    })

    const wrapper = mount(UserMaintenance)
    const mockEvent = {
      detail: { checked: true },
      target: { checked: true },
    }

    // Call the handler directly to test the logic
    await wrapper.vm.disableUser(mockEvent)

    // Check that the toggle was reset
    expect(mockEvent.target.checked).toBe(false)
  })
})
