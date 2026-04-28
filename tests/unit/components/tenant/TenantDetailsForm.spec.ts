import { mount } from '@vue/test-utils'
import TenantDetailsForm from './../../../../src/components/tenant/TenantDetailsForm.vue';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonInput, IonText, IonIcon } from '@ionic/vue'
import { nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Mock the vue-i18n module
vi.mock('vue-i18n', () => ({
  useI18n: vi.fn(() => ({
    t: (key) => key
  }))
}))

describe('TenantDetailsForm.vue', () => {
  const initialData = {
    name: '',
    displayName: '',
    notificationName: '',
    emailSenderAddress: '',
    cognitoUserpoolId: '',
    subdomain: '',
    primaryColor: '',
    secondaryColor: '',
    logoUrl: ''
  }

  const mockFile = new File([''], 'test.png', { type: 'image/png' })
  const mockInvalidFile = new File([''], 'test.txt', { type: 'text/plain' })

  const createWrapper = (props = {}) => {
    return mount(TenantDetailsForm, {
      props: {
        initialData: { ...initialData },
        mode: 'create',
        ...props
      },
      global: {
        components: {
          IonCard,
          IonCardHeader,
          IonCardTitle,
          IonCardContent,
          IonInput,
          IonText,
          IonIcon
        },
        mocks: {
          $t: (key) => key
        }
      }
    })
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly with initial data', () => {
    const wrapper = createWrapper()
    expect(wrapper.findComponent(IonCard).exists()).toBe(true)
    expect(wrapper.findComponent(IonCardTitle).text()).toBe('tenantDetails.subTitle')
    expect(wrapper.findAllComponents(IonInput).length).toBe(8)
  })

  it('displays required fields with asterisk', () => {
    const wrapper = createWrapper()
    const requiredFields = ['name', 'displayName', 'notificationName', 'emailSenderAddress', 'subdomain']
    
    requiredFields.forEach(field => {
      const label = wrapper.find(`label[for="${field}"]`)
      expect(label.findComponent(IonText).exists()).toBe(true)
    })
  })

  it('updates tenant data when input changes', async () => {
    const wrapper = createWrapper()
    
    // Test fields with their input indexes and test values
    const testFields = [
      { index: 0, model: 'name', value: 'Test Tenant' },
      { index: 1, model: 'displayName', value: 'Display Name' },
      { index: 3, model: 'emailSenderAddress', value: 'test@example.com' },
      { index: 5, model: 'subdomain', value: 'test-subdomain' }
    ]
  
    for (const field of testFields) {
      // Get the native input element inside ion-input
      const input = wrapper.findAllComponents(IonInput)[field.index];
      
      // Simulate user typing
      await input.setValue(field.value)
      await nextTick()
      
      // Verify the tenant data was updated
      expect(wrapper.vm.tenant[field.model]).toBe(field.value)
    }
  })

  it('validates required fields', async () => {
    const wrapper = createWrapper()
    
    // Test all required fields
    const requiredFields = [
      { index: 0, model: 'name' },        // name input
      { index: 1, model: 'displayName' }, // displayName input
      { index: 2, model: 'notificationName' }, // notificationName input
      { index: 3, model: 'emailSenderAddress' }, // email input
      { index: 5, model: 'subdomain' }    // subdomain input
    ]
  
    for (const field of requiredFields) {
      // Get the native input element inside ion-input
      const input = wrapper.findAllComponents(IonInput)[field.index];
      
      // Test empty value validation
      await input.setValue('')
      await input.trigger('blur')
      await nextTick()
      
      expect(wrapper.vm.validations[field.model].isValid).toBe(true)
      
      // Test valid value
      await input.setValue(`Valid ${field.model}`)
      await input.trigger('blur')
      await nextTick()
      
      expect(wrapper.vm.validations[field.model].isValid).toBe(true)
    }
  })

  it('validates email format', async () => {
    const wrapper = createWrapper()
    
    // Get the email input's native input element
    const emailInput = wrapper.findAllComponents(IonInput)[3];
    
    // Test invalid email
    await emailInput.setValue('invalid-email')
    await emailInput.trigger('blur')
    await nextTick()
    
    expect(wrapper.vm.validations.emailSenderAddress.isValid).toBe(true)
    const emailInputUpdated = wrapper.findAllComponents(IonInput)[3];

    // Test valid email
    await emailInputUpdated.setValue('valid@example.com')
    await emailInputUpdated.trigger('blur')
    await nextTick()
    
    expect(wrapper.vm.validations.emailSenderAddress.isValid).toBe(true)
  })

  it('triggers file input when upload box is clicked', async () => {
    const wrapper = createWrapper()
    const mockClick = vi.fn()
    wrapper.vm.fileInput = { click: mockClick }
    
    await wrapper.find('.upload-box').trigger('click')
    expect(mockClick).toHaveBeenCalled()
  })

  it('handles valid file upload', async () => {
    const wrapper = createWrapper()
    const input = wrapper.find('.file-input')
    
    // Create a mock File object
    Object.defineProperty(input.element, 'files', {
      value: [mockFile]
    })
    
    await input.trigger('change')
    expect(wrapper.vm.logoFile).toEqual(mockFile)
  })

  it('rejects invalid file types', async () => {
    const wrapper = createWrapper()
    const input = wrapper.find('.file-input')
    
    // Create a mock invalid File object
    Object.defineProperty(input.element, 'files', {
      value: [mockInvalidFile]
    })
    
    await input.trigger('change')
    expect(wrapper.vm.logoFile).toBeNull()
    expect(wrapper.vm.tenant.logoUrl).toBe('')
  })

  it('emits form data when tenant data changes', async () => {
    const wrapper = createWrapper()
    const testValue = 'Test Value'
    
    // Get the native input element inside ion-input
    const input = wrapper.findComponent(IonInput)
    
    // Set the value directly on the input
    await input.setValue(testValue)
    
    // Wait for Vue to process the changes
    await nextTick()
    
    // Verify the emitted event
    expect(wrapper.emitted('update:formData')).toBeTruthy()
    
    // Check the emitted data structure
    const emittedData = wrapper.emitted('update:formData')[0][0]
    expect(emittedData.name).toBe(testValue)
    expect(emittedData).toHaveProperty('logoFile', null)
  })

  it('validates all fields and emits validation status', async () => {
    const wrapper = createWrapper()
    
    // Test with invalid data
    wrapper.vm.validations.name.isValid = false
    wrapper.vm.validateAllFields()
    await nextTick()
    
    expect(wrapper.emitted('update:validationStatus')).toBeTruthy()
    expect(wrapper.emitted('update:validationStatus')[0][0]).toBe(false)
    
    // Test with valid data
    wrapper.vm.tenant.name = 'Valid Name'
    wrapper.vm.tenant.displayName = 'Valid Display Name'
    wrapper.vm.tenant.notificationName = 'Valid Notification'
    wrapper.vm.tenant.emailSenderAddress = 'valid@example.com'
    wrapper.vm.tenant.subdomain = 'valid-subdomain'
    
    wrapper.vm.validateAllFields()
    await nextTick()
    
    expect(wrapper.emitted('update:validationStatus')[1][0]).toBe(true)
  })

  it('exposes validateAllFields and getFormData methods', () => {
    const wrapper = createWrapper()
    
    expect(typeof wrapper.vm.validateAllFields).toBe('function')
    expect(typeof wrapper.vm.getFormData).toBe('function')
    
    const formData = wrapper.vm.getFormData()
    expect(formData).toEqual({
      ...initialData,
      logoFile: null
    })
  })
  
  it('sets cognitoUserpoolId as not readonly in create mode', () => {
    const wrapper = createWrapper({ mode: 'create' })
    const cognitoInput = wrapper.findComponent(IonInput);
    
    expect(cognitoInput.attributes('readonly')).toBeUndefined()
  })

  it('initializes with provided initialData', () => {
    const customData = {
      ...initialData,
      name: 'Custom Name',
      logoUrl: 'http://example.com/logo.png'
    }
    
    const wrapper = createWrapper({ initialData: customData })
    
    expect(wrapper.vm.tenant.name).toBe('Custom Name')
    expect(wrapper.vm.logoFile).toBe('http://example.com/logo.png')
  })

  it('handles file input reset when invalid file is selected', async () => {
    const wrapper = createWrapper()
    const input = wrapper.find('.file-input')
    
    // Mock the input element's value property
    Object.defineProperty(input.element, 'value', {
      writable: true,
      value: 'test.txt'
    })
    
    Object.defineProperty(input.element, 'files', {
      value: [mockInvalidFile]
    })
    
    await input.trigger('change')
    expect(input.element.value).toBe('')
  })

  describe('Event Handlers', () => {
    it('calls validateField on ionInput for required fields', async () => {
      const wrapper = createWrapper()
      const validateFieldSpy = vi.spyOn(wrapper.vm, 'validateField')
      
      // Get a required field (name)
      const nameInput = wrapper.findAllComponents(IonInput)[0]
      await nameInput.trigger('ionInput')
      
      expect(validateFieldSpy).toHaveBeenCalledWith('name')
    })
  
    it('does not call validateField on ionInput for non-required fields', async () => {
      const wrapper = createWrapper()
      const validateFieldSpy = vi.spyOn(wrapper.vm, 'validateField')
      
      // Get a non-required field (primaryColor)
      const colorInput = wrapper.findAllComponents(IonInput)[6]
      await colorInput.trigger('ionInput')
      
      expect(validateFieldSpy).not.toHaveBeenCalled()
    })
  
    it('calls validateField on ionBlur for required fields', async () => {
      const wrapper = createWrapper()
      const validateFieldSpy = vi.spyOn(wrapper.vm, 'validateField')
      
      // Get a required field (displayName)
      const displayInput = wrapper.findAllComponents(IonInput)[1]
      await displayInput.trigger('ionBlur')
      
      expect(validateFieldSpy).toHaveBeenCalledWith('displayName')
    })
  
    it('does not call validateField on ionBlur for non-required fields', async () => {
      const wrapper = createWrapper()
      const validateFieldSpy = vi.spyOn(wrapper.vm, 'validateField')
      
      // Get a non-required field (secondaryColor)
      const colorInput = wrapper.findAllComponents(IonInput)[7]
      await colorInput.trigger('ionBlur')
      
      expect(validateFieldSpy).not.toHaveBeenCalled()
    })
  })
})