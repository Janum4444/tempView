import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import CreateUserButton from '../../../src/components/buttons/user/CreateUserButton.vue'

// Mock Ionic modal controller
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  return {
    ...actual,
    modalController: {
      create: vi.fn(() => ({
        present: vi.fn(),
        onDidDismiss: vi.fn(() => Promise.resolve()),
      })),
    },
  }
})

describe('CreateUserButton.vue', () => {
  it('renders the button with the correct text when canCreateUser is true', () => {
    const wrapper = mount(CreateUserButton, {
      computed: {
        canCreateUser: () => true, // Mock canCreateUser as true
      },
    })
    expect(wrapper.find('ion-button').exists()).toBe(true)
    expect(wrapper.find('ion-button').text()).toBe('createNewUser')
  })

  it('does not render the button when canCreateUser is false', () => {
    const wrapper = mount(CreateUserButton, {
      computed: {
        canCreateUser: () => false, // Mock canCreateUser as false
      },
    })
    expect(wrapper.find('ion-button').exists()).toBe(false)
  })

  it('opens the modal when the button is clicked', async () => {
    const openModalSpy = vi.spyOn(CreateUserButton.methods, 'openModal')
    const wrapper = mount(CreateUserButton, {
      computed: {
        canCreateUser: () => true, // Mock canCreateUser as true
      },
    })

    const button = wrapper.find('ion-button')
    await button.trigger('click')

    expect(openModalSpy).toHaveBeenCalled()
  })
})
