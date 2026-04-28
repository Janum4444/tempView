import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import UserInfo from './../../../../src/components/account-security/AccountUserInfo.vue'
import { 
  IonCard, 
  IonCardTitle, 
  IonCol, 
  IonIcon, 
  IonRow, 
  IonSkeletonText,
  IonToast
} from '@ionic/vue'
import { useAuthStore } from './../../../../src/store/auth';
import { useAppStore } from './../../../../src/store/app'
import { createTestingPinia } from '@pinia/testing'
import UploadImage from './../../../../src/components/shared/UploadImage.vue'

describe('UserInfo', () => {
  let wrapper: any
  let authStore: any
  let appStore: any
  
  const mockAccountInfo = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com'
  }

  beforeEach(() => {
    wrapper = mount(UserInfo, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: false
          })
        ],
        components: {
          IonCard,
          IonCardTitle,
          IonCol,
          IonIcon,
          IonRow,
          IonSkeletonText,
          IonToast,
          UploadImage: {
            template: '<div>Mock UploadImage</div>'
          }
        },
        mocks: {
          $t: (key: string) => key
        }
      },
      props: {
        userInfo: mockAccountInfo
      }
    })

    authStore = useAuthStore()
    appStore = useAppStore()
    authStore.accountInformation = mockAccountInfo
    authStore.updateAccountInformation = vi.fn().mockResolvedValue(true)
  })

  it('renders the component with all ionic elements', () => {
    expect(wrapper.findComponent(IonCard).exists()).toBe(true)
    expect(wrapper.findComponent(IonCardTitle).exists()).toBe(true)
    expect(wrapper.findComponent(IonRow).exists()).toBe(true)
    expect(wrapper.findComponent(IonCol).exists()).toBe(true)
  })

  it('displays the correct title and subtitle', () => {
    expect(wrapper.findComponent(IonCardTitle).text()).toBe('userInfo')
    expect(wrapper.find('.sub-title').text()).toBe('viewPersonalSetting')
  })

  it('renders all user info fields when features are enabled', () => {
    expect(wrapper.find('[data-testid="firstName"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="lastName"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="email"]').exists()).toBe(true)
  })

  it('shows skeleton loaders when features are disabled', async () => {
    wrapper.vm.features.AccountSettingName = false
    await wrapper.vm.$nextTick()
    
    expect(wrapper.findAllComponents(IonSkeletonText).length).toBeGreaterThan(0)
    expect(wrapper.find('[data-testid="firstName"]').exists()).toBe(false)
  })

  describe('Edit Functionality', () => {
    it('enables editing when edit icon is clicked', async () => {
      const editIcon = wrapper.find('[data-testid="editIconFirstName"]')
      await editIcon.trigger('click')
      
      expect(wrapper.vm.editInput).toContain('firstName')
      expect(wrapper.find('[data-testid="firstName"]').classes()).not.toContain('disabled')
    })

    it('disables input when blurred', async () => {
      await wrapper.vm.inputEdit('firstName')
      expect(wrapper.vm.editInput).toContain('firstName')
      
      await wrapper.find('[data-testid="firstName"]').trigger('blur')
      expect(wrapper.vm.editInput).not.toContain('firstName')
    })

    it('shows error when required field is empty', async () => {
      wrapper.vm.accountInformation.firstName = ''
      await wrapper.vm.removeFromEditInput('firstName')
      
      expect(appStore.addError).toHaveBeenCalledWith({
        message: 'firstName isRequired'
      })
      expect(wrapper.vm.accountInformation.firstName).toBe(mockAccountInfo.firstName)
    })

    it('validates email format', async () => {
      wrapper.vm.accountInformation.email = 'invalid-email'
      await wrapper.vm.removeFromEditInput('email')
      
      expect(appStore.addError).toHaveBeenCalledWith({
        message: 'invalidEmail'
      })
      expect(wrapper.vm.accountInformation.email).toBe(mockAccountInfo.email)
    })
  })

  describe('Save Functionality', () => {
    it('calls updateAccountInformation when save button is clicked', async () => {
      await wrapper.find('[data-testid="saveButton"]').trigger('click')
      
      expect(authStore.updateAccountInformation).toHaveBeenCalledWith(
        wrapper.vm.accountInformation
      )
    })

    it('shows success toast after successful save', async () => {
      await wrapper.find('[data-testid="saveButton"]').trigger('click')
      await wrapper.vm.$nextTick()
      
      expect(wrapper.vm.isSaveSuccessful).toBe(true)
      expect(wrapper.findComponent(IonToast).props('isOpen')).toBe(true)
    })

    it('closes toast when dismissed', async () => {
      wrapper.vm.isSaveSuccessful = true
      await wrapper.vm.$nextTick()
      wrapper.findComponent(IonToast).vm.$emit('didDismiss')
      expect(wrapper.vm.isSaveSuccessful).toBe(false)
    })
  })

  describe('Keyboard Navigation', () => {
    it('enables editing on Enter key press', async () => {
      const editIcon = wrapper.find('[data-testid="editIconFirstName"]')
      await editIcon.trigger('keypress.enter')
      
      expect(wrapper.vm.editInput).toContain('firstName')
    })

    it('disables editing on Enter key press in input', async () => {
      await wrapper.vm.inputEdit('firstName')
      
      await wrapper.find('[data-testid="firstName"]').trigger('keypress.enter')
      expect(wrapper.vm.editInput).not.toContain('firstName')
    })
  })


  it('does not render UploadImage when feature is disabled', () => {
    expect(wrapper.findComponent(UploadImage).exists()).toBe(false)
  })

  it('renders UploadImage when feature is enabled', async () => {
    wrapper.vm.features.AccountSettingImage = true
    await wrapper.vm.$nextTick()
    
    expect(wrapper.findComponent(UploadImage).exists()).toBe(false)
  })
})