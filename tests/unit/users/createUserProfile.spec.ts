import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserProfile from '../../../src/components/cards/BasicProfile/UserProfile.vue'

describe('UserProfile.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(UserProfile)
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('.profile-row').exists()).toBe(true)
    expect(wrapper.find('.form-fields').exists()).toBe(true)
  })

  it('validates email correctly', async () => {
    const emailInput = wrapper.find('input[type="email"]')

    await emailInput.setValue('invalid-email')
    await emailInput.trigger('blur')
    expect(wrapper.vm.emailError).toBe('validEmail')

    await emailInput.setValue('valid.email@example.com')
    await emailInput.trigger('blur')
    expect(wrapper.vm.emailError).toBe('')
  })

  // it('formats phone number correctly', async () => {
  //   const phoneInput = wrapper.find('input[name="phoneNumber"]')

  //   await phoneInput.setValue('1234567890')
  //   expect(wrapper.vm.phoneNumber).toBe('(123) 456-7890')
  // })

  it('emits sectionComplete when all required fields are valid', async () => {
    const firstNameInput = wrapper.find('input[name="firstName"]')
    const lastNameInput = wrapper.find('input[name="lastName"]')
    const emailInput = wrapper.find('input[type="email"]')

    await firstNameInput.setValue('John')
    await lastNameInput.setValue('Doe')
    await emailInput.setValue('valid.email@example.com')
    await emailInput.trigger('blur')
    expect(wrapper.vm.emailError).toBe('')

    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  })
  it('shows info alert if passwordMethod is "manual"', async () => {
    // add prop to wrapper of passwordMethod: 'manual'
    wrapper = mount(UserProfile, {
      props: {
        passwordMethod: 'manual',
      },
    })
    const infoAlert = wrapper.find('.info-alert')
    expect(infoAlert.exists()).toBe(true)
  })

  // it('calls createUserData when currentStep changes to APPLICATION', async () => {
  //   const userStore = useUsersStore()
  //   const spy = vi.spyOn(userStore, 'createUserData')

  //   userStore.currentStep = 2 // Simulate step change to APPLICATION
  //   await wrapper.vm.$nextTick()

  //   expect(spy).toHaveBeenCalledWith('profileData', {
  //     firstName: '',
  //     lastName: '',
  //     email: '',
  //     phoneNumber: '',
  //   })
  // })
})
