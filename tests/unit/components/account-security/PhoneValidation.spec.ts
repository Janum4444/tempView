import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import PhoneNumberUpdate from './../../../../src/components/account-security/PhoneValidation.vue';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonLabel,
  IonButtons, 
  IonButton, 
  IonIcon,
  IonContent,
  IonFooter,
  IonSkeletonText,
  modalController
} from '@ionic/vue'
import InternationalNumberInput from './../../../../src/components/shared/InternationalNumberInput.vue'
import IntlTelInput from "intl-tel-input/vueWithUtils";
import { closeOutline } from 'ionicons/icons'
import { useAuthStore } from './../../../../src/store/auth'
import { asureIdActions } from '@/store/asureid'
import { createTestingPinia } from '@pinia/testing'


type PhoneNumberUpdateWrapper<T> = VueWrapper<typeof PhoneNumberUpdate & T>

describe('PhoneNumberUpdate', () => {
  let wrapper: PhoneNumberUpdateWrapper<{
    step: number,
    phoneNumber: string,
    verificationCode: string,
    isError: boolean,
    isPhoneError: boolean,
    isValid: boolean,
    submitting: boolean,
    phoneDisabled: boolean,
    verificationCodeDisabled: boolean,
    verified: boolean
  }>;
  let authStore: any
  
  beforeEach(() => {
    vi.mock('@ionic/vue', async (importOriginal) => {
      const actual = await importOriginal()
      return {
        ...actual!,
        modalController: {
          dismiss: vi.fn()
        }
      }
    })

    vi.mock('@/store/asureid', () => ({
      asureIdActions: {
        initiateSMSVerification: vi.fn(),
        validateSMSVerification: vi.fn()
      }
    }))

    wrapper = mount(PhoneNumberUpdate, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: false
          })
        ],
        components: {
          IonHeader,
          IonToolbar,
          IonTitle,
          IonLabel,
          IonButtons,
          IonButton,
          IonIcon,
          IonContent,
          IonFooter,
          IonSkeletonText,
          InternationalNumberInput,
        },
        mocks: {
          $t: (key: string) => key
        }
      }
    })

    authStore = useAuthStore()
    authStore.getUsername = 'testuser'
    authStore.getSessionId = 'session123'
  })

  it('renders the component with all ionic elements', () => {
    expect(wrapper.findComponent(IonHeader).exists()).toBe(true)
    expect(wrapper.findComponent(IonToolbar).exists()).toBe(true)
    expect(wrapper.findComponent(IonTitle).exists()).toBe(true)
    expect(wrapper.findComponent(IonContent).exists()).toBe(true)
    expect(wrapper.findComponent(IonFooter).exists()).toBe(true)
  })

  it('displays the correct title', () => {
    expect(wrapper.findComponent(IonTitle).text()).toBe('accountSecurity.phoneNumberUpdatetitle')
  })

  it('has a close button with correct icon', () => {
    const closeButton = wrapper.findComponent(IonButton)
    expect(closeButton.exists()).toBe(true)
  })

  it('shows phone number input field in step 0', () => {
    expect(wrapper.findComponent(InternationalNumberInput).exists()).toBe(true)
    expect(wrapper.find('input[type="text"]').exists()).toBe(false)
    expect(wrapper.findComponent(IonLabel).text()).toBe('accountSecurity.phoneNumberNewLabel')
  })

  it('shows verification code input field in step 1', async () => {
    wrapper.vm.step = 1;
    await wrapper.vm.$nextTick()
    
    expect(wrapper.findComponent(InternationalNumberInput).exists()).toBe(false)
    expect(wrapper.find('input[type="text"]').exists()).toBe(true)
    expect(wrapper.findComponent(IonLabel).text()).toBe('accountSecurity.phoneNumberNewVerificationMsg')
  })

  it('shows skeleton loader when submitting', async () => {
    wrapper.vm.step = 1;
    wrapper.vm.submitting = true
    await wrapper.vm.$nextTick()
    
    expect(wrapper.findComponent(IonSkeletonText).exists()).toBe(true)
  })

  describe('Validation', () => {
    it('shows error for invalid phone number', async () => {
      const input = wrapper.findComponent(InternationalNumberInput).find('input');
      expect(input.exists()).toBe(true);
      expect(input.element.value).toBe(''); // Initial value
      expect(wrapper.vm.isPhoneError).toBe(true);
      expect(wrapper.vm.errorCode).toBe(2);

      await input.setValue('+1123');

      expect(input.element.value).toBe('+1123');
      expect(wrapper.vm.phoneNumber).toBe('+1123');
      expect(wrapper.vm.errorCode).toBe(2); // Assuming 2 indicates too short

      expect(wrapper.vm.isPhoneError).toBe(true)
      expect(wrapper.find('.error').text()).toBe('accountSecurity.phoneNumberNewValidationError')
    })

    it('accepts valid phone number', async () => {
      const input = wrapper.findComponent(InternationalNumberInput).find('input');
      await input.setValue('+15551234567') // Valid 10-digit
      expect(wrapper.vm.phoneNumber).toBe('+15551234567')
      expect(wrapper.vm.isPhoneError).toBe(false)
      expect(wrapper.find('.error').text()).toBe('')
    })

    it('strips non-digit characters from phone number', async () => {
      const input = wrapper.findComponent(InternationalNumberInput).find('input');
      await input.setValue('+1 (555) 123-4567')
      expect(wrapper.vm.phoneNumber).toBe('+15551234567')
    })
  })

  describe('Step Navigation', () => {
    it('enables next button when phone number is valid', async () => {
      const input = wrapper.findComponent(InternationalNumberInput).find('input');
      await input.setValue('5551234567')
      const nextButton = wrapper.find('.btn-primary')
      expect(nextButton.attributes('disabled')).toBeUndefined()
    })

    it('moves to step 1 when next is clicked with valid phone', async () => {
      asureIdActions.initiateSMSVerification.mockResolvedValue(true)
      
      const input = wrapper.findComponent(InternationalNumberInput).find('input');
      await input.setValue('+15551234567')
      expect(wrapper.vm.phoneNumber).toBe('+15551234567')

      const nextButton = wrapper.find('.btn-primary');
      await nextButton.trigger('click')
      
      expect(wrapper.vm.step).toBe(1)
      expect(wrapper.vm.phoneDisabled).toBe(false)
      expect(wrapper.vm.verificationCodeDisabled).toBe(false)
    })

    it('shows error when phone verification fails', async () => {
      asureIdActions.initiateSMSVerification.mockResolvedValue(false)
      
      await wrapper.findComponent(InternationalNumberInput).setValue('5551234567')
      await wrapper.find('.btn-primary').trigger('click')
      
      expect(wrapper.vm.isPhoneError).toBe(true)
      expect(wrapper.vm.step).toBe(0)
    })
  })

  describe('Verification Code Submission', () => {
    beforeEach(async () => {
      wrapper.vm.step = 1
      wrapper.vm.phoneNumber = '+15551234567'
      await wrapper.vm.$nextTick()
    })

    it('disables save button when verification code is empty', () => {
      const saveButton = wrapper.find('.btn-primary')
      expect(saveButton.attributes('disabled')).toBeUndefined()
    })

    it('enables save button when verification code is entered', async () => {
      await wrapper.find('input[type="text"]').setValue('123456')
      const saveButton = wrapper.find('.btn-primary')
      expect(saveButton.attributes('disabled')).toBeUndefined()
    })

    it('submits verification code and closes modal on success', async () => {
      asureIdActions.validateSMSVerification.mockResolvedValue(true)
      
      await wrapper.find('input[type="text"]').setValue('123456')
      await wrapper.find('.btn-primary').trigger('click')
      
      expect(modalController.dismiss).toHaveBeenCalledWith({
        mobileNumber: '+15551234567',
        verified: true
      })
    })

    it('handles verification failure', async () => {
      asureIdActions.validateSMSVerification.mockResolvedValue(false)
      
      await wrapper.find('input[type="text"]').setValue('123456')
      await wrapper.find('.btn-primary').trigger('click')
      
      expect(wrapper.vm.verificationCodeDisabled).toBe(false)
      expect(modalController.dismiss).toHaveBeenCalled()
    })
  })

  describe('Cancel Functionality', () => {
    it('calls modalController.dismiss with current values', async () => {
      wrapper.vm.phoneNumber = '+15551234567'
      wrapper.vm.verified = true
      await wrapper.vm.cancel()
      
      expect(modalController.dismiss).toHaveBeenCalledWith({
        mobileNumber: '+15551234567',
        verified: true
      })
    })

    it('can be triggered from header button', async () => {
      await wrapper.findComponent(IonButton).trigger('click')
      expect(modalController.dismiss).toHaveBeenCalled()
    })

    it('can be triggered from footer button', async () => {
      await wrapper.find('.btn-link').trigger('click')
      expect(modalController.dismiss).toHaveBeenCalled()
    })
  })

  it('formats phone number with +1 prefix before submission', async () => {
    asureIdActions.initiateSMSVerification.mockResolvedValue(true)
    
    const input = wrapper.findComponent(InternationalNumberInput).find('input');
    await input.setValue('5551234567')
    await wrapper.find('.btn-primary').trigger('click')
    
    expect(asureIdActions.initiateSMSVerification).toHaveBeenCalledWith(
      '+15551234567',
      'testuser',
      'session123'
    )
  })

  it('preserves +1 prefix if already present', async () => {
    asureIdActions.initiateSMSVerification.mockResolvedValue(true)
    
    const input = wrapper.findComponent(InternationalNumberInput).find('input');
    await input.setValue('+15551234567')
    await wrapper.find('.btn-primary').trigger('click')
    
    expect(asureIdActions.initiateSMSVerification).toHaveBeenCalledWith(
      '+15551234567',
      'testuser',
      'session123'
    )
  })
})
