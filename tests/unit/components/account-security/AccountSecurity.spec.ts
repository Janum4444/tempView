import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { IonCard, IonCardTitle, IonIcon, IonSkeletonText, IonToast, modalController } from '@ionic/vue'
import AccountSecurity from './../../../../src/components/account-security/AccountSecurity.vue';
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from './../../../../src/store/auth'
import { useAppStore } from './../../../../src/store/app'


vi.mock('ionicons/icons', () => ({
  addCircleOutline: 'add-circle-outline',
  callOutline: 'call-outline',
  phonePortraitOutline: 'phone-portrait-outline',
  createOutline: 'create-outline',
  closeOutline: 'close-outline',
  checkmarkCircleOutline: 'checkmark-circle-outline'
}))

const mockModal = {
  present: vi.fn(),
  onDidDismiss: vi.fn(() => Promise.resolve({ 
    data: { verified: false } 
  }))
}

vi.mock('@ionic/vue', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    modalController: {
      create: vi.fn(() => Promise.resolve(mockModal))
    }
  }
})

describe('AccountSecurity.vue', () => {
  let wrapper: any
  let authStore: any
  let appStore: any

  beforeEach(async () => {
    setActivePinia(createPinia())
    authStore = useAuthStore()
    appStore = useAppStore()
    authStore.$patch({
      accountInformation: {
        mobileNumber: '+1234567890'
      },
      currentUser: {
        phone_number: '+1234567890'
      }
    })

    wrapper = mount(AccountSecurity, {
      global: {
        components: {
          IonCard,
          IonCardTitle,
          IonIcon,
          IonSkeletonText,
          IonToast
        },
        mocks: {
          $t: (msg: string) => msg
        }
      },
      props: {
        userInfo: {}
      }
    })

    await wrapper.vm.$nextTick()
  })

  it('renders the component', () => {
    expect(wrapper.findComponent(IonCard).exists()).toBe(true)
    expect(wrapper.findComponent(IonCardTitle).text()).toContain('accountSecurity.accountSecurity')
  })

  it('displays account security subtitle', () => {
    expect(wrapper.find('i').text()).toContain('accountSecurity.accountSecuritySubTitle')
  })

  describe('Sign In Methods section', () => {
    it('shows sign in methods when feature is enabled', async () => {
      await wrapper.setData({
        featuresEnabled: { AccountSettingSignInMethods: true }
      })
      expect(wrapper.find('.sub-title').text()).toContain('accountSecurity.advisableSignIn')
      expect(wrapper.find('.micro-title').text()).toContain('accountSecurity.microsoftAuthenticator')
    })

    it('hides sign in methods when feature is disabled', async () => {
      await wrapper.setData({
        featuresEnabled: { AccountSettingSignInMethods: false }
      })
      expect(wrapper.find('.sub-title').exists()).toBe(false)
    })
  })

  describe('Phone Number section', () => {
    beforeEach(async () => {
      await wrapper.setData({
        featuresEnabled: { AccountSettingPhoneNumber: true }
      })
    })

    it('displays phone number when available', async () => {
      await wrapper.setData({
        accountInformation: { mobileNumber: "+1234567890" }
      })
      expect(wrapper.find('input[data-testid="phoneNumber"]').exists()).toBe(true)
      expect(wrapper.find('input[data-testid="phoneNumber"]').element.value).toBe('+1234567890')
    })

    it('shows skeleton when phone number is loading', async () => {
      await wrapper.setData({
        accountInformation: { mobileNumber: null }
      })
      expect(wrapper.findComponent(IonSkeletonText).exists()).toBe(true)
    })

    it('opens phone validation modal on edit', async () => {
      await wrapper.vm.editPhoneNumber()
      expect(modalController.create).toHaveBeenCalled()
    })

    it('shows validation errors for invalid phone number', () => {
      wrapper.vm.accountInformation.mobileNumber = ''
      const emptyValidation = wrapper.vm.checkMobileNumberValidation()
      expect(emptyValidation.isValid).toBe(false)
      expect(emptyValidation.err.isRequiredError).toBe(true)

      wrapper.vm.accountInformation.mobileNumber = '123'
      const invalidValidation = wrapper.vm.checkMobileNumberValidation()
      expect(invalidValidation.isValid).toBe(false)
      expect(invalidValidation.err.invalidPhoneNumber).toBe(true)
    })
  })

  describe('Authenticator App section', () => {
    it('displays when feature is enabled', async () => {
      await wrapper.setData({
        featuresEnabled: { AccountSettingTOTP: true }
      })
      expect(wrapper.text()).toContain('accountSecurity.authenticatorApp')
      expect(wrapper.text()).toContain('accountSecurity.timeBasedTimePassword')
    })
  })

  describe('Toast notifications', () => {
    it('shows success toast when request is processed', async () => {
      await wrapper.setData({ isSaveSuccessful: true })
      const toast = wrapper.findComponent(IonToast)
      expect(toast.props('isOpen')).toBe(true)
      expect(toast.props('message')).toContain('yourRequestHasBeenProcessed')
    })

    it('dismisses toast when closed', async () => {
      await wrapper.setData({ isSaveSuccessful: true })
      const toast = wrapper.findComponent(IonToast)
      await toast.vm.$emit('didDismiss')
      expect(wrapper.vm.isSaveSuccessful).toBe(false)
    })
  })
})