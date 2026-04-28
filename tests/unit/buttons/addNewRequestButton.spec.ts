import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import AddNewRequestButton from '../../../src/components/buttons/migration/AddNewRequestButton.vue'
import { modalController } from '@ionic/vue'

// Mock Ionic modal controller
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual<typeof import('@ionic/vue')>('@ionic/vue')
  return {
    ...actual,
    modalController: {
      create: vi.fn(() => ({
        present: vi.fn(),
      })),
    },
  }
})

describe('AddNewRequestButton.vue', () => {
  it('renders the button with the correct text', () => {
    const wrapper = mount(AddNewRequestButton)
    expect(wrapper.find('ion-button').exists()).toBe(true)
    expect(wrapper.find('ion-button').text()).toBe('addNewRequest')
  })

  
  it('calls openModal when the button is clicked', async () => {
    const openModalSpy = vi.spyOn(AddNewRequestButton.methods, 'openModal')
    const wrapper = mount(AddNewRequestButton)

    const button = wrapper.find('ion-button')
    await button.trigger('click')

    expect(openModalSpy).toHaveBeenCalled()
  })
})
