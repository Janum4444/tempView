import { mount } from '@vue/test-utils'
import { useI18n } from 'vue-i18n'
import { useTenantsStore } from './../../../../src/store/tenants';
import { modalController } from '@ionic/vue'
import TenantDetails from './../../../../src/components/tenant/TenantDetails.vue';
import TenantDetailsForm from './../../../../src/components/tenant/TenantDetailsForm.vue';

import {vi, expect, describe, it, beforeEach} from 'vitest';
vi.mock('vue-i18n')
vi.mock('./../../../../src/store/tenants')
vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn()
    }
  }
})

describe('TenantDetails', () => {
  const mockT = vi.fn((key) => key)
  const mockTenantStore = {
    createTenant: vi.fn(),
    updateTenant: vi.fn()
  }

  beforeEach(() => {
    vi.clearAllMocks();
    (useI18n as any).mockReturnValue({ t: mockT });
    (useTenantsStore as any).mockReturnValue(mockTenantStore)
  })

  describe('Initialization', () => {
    it('renders with create title when mode is create', () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      expect(wrapper.findComponent(TenantDetailsForm).exists()).toBe(true)
      expect(mockT).toHaveBeenCalledWith('tenantDetails.createTitle')
    })

    it('renders with edit title when mode is edit', () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'edit'
        }
      })

      expect(wrapper.findComponent(TenantDetailsForm).exists()).toBe(true)
      expect(mockT).toHaveBeenCalledWith('tenantDetails.title')
    })

    it('initializes with empty form data when no initialData provided', () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      const formComponent = wrapper.findComponent(TenantDetailsForm)
      expect(formComponent.props('initialData')).toEqual({
        name: '',
        displayName: '',
        notificationName: '',
        emailSenderAddress: '',
        cognitoUserpoolId: '',
        subdomain: '',
        primaryColor: '',
        secondaryColor: '',
        logoUrl: ''
      })
    })

    it('initializes with provided initialData', () => {
      const initialData = {
        name: 'test-tenant',
        displayName: 'Test Tenant'
      }

      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'edit',
          initialData
        }
      })

      const formComponent = wrapper.findComponent(TenantDetailsForm)
      expect(formComponent.props('initialData')).toEqual({
        name: 'test-tenant',
        displayName: 'Test Tenant',
        notificationName: '',
        emailSenderAddress: '',
        cognitoUserpoolId: '',
        subdomain: '',
        primaryColor: '',
        secondaryColor: '',
        logoUrl: ''
      })
    })
  })

  describe('Form Handling', () => {
    it('updates form data when child component emits update', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      const testData = {
        name: 'new-tenant',
        displayName: 'New Tenant'
      }

      await wrapper.findComponent(TenantDetailsForm).vm.$emit('update:formData', testData)
      
      expect(wrapper.vm.formData).toEqual(testData)
    })

    it('updates validation status when child component emits update', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      await wrapper.findComponent(TenantDetailsForm).vm.$emit('update:validationStatus', true)
      expect(wrapper.vm.isFormValid).toBe(true)

      await wrapper.findComponent(TenantDetailsForm).vm.$emit('update:validationStatus', false)
      expect(wrapper.vm.isFormValid).toBe(false)
    })
  })

  describe('Cancel', () => {
    it('calls modalController.dismiss when cancel button clicked', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      await wrapper.find('.cancel-color').trigger('click')
      expect(modalController.dismiss).toHaveBeenCalledWith(null, 'cancel')
    })

    it('calls modalController.dismiss when close icon clicked', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      await wrapper.find('ion-icon').trigger('click')
      expect(modalController.dismiss).toHaveBeenCalledWith(null, 'cancel')
    })
  })

  describe('Save', () => {
    it('does not save when form is invalid', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      // Mock the form component's validateAllFields to return false
      wrapper.vm.tenantForm = {
        validateAllFields: vi.fn().mockReturnValue(false)
      }

      await wrapper.vm.saveDetails()

      expect(mockTenantStore.createTenant).not.toHaveBeenCalled()
      expect(modalController.dismiss).not.toHaveBeenCalled()
    })

    it('calls createTenant and dismisses when mode is create and form is valid', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      const formData = {
        name: 'new-tenant',
        displayName: 'New Tenant'
      }

      wrapper.vm.formData = formData
      wrapper.vm.isFormValid = true
      wrapper.vm.tenantForm = {
        validateAllFields: vi.fn().mockReturnValue(true)
      }

      mockTenantStore.createTenant.mockResolvedValue(true)

      await wrapper.vm.saveDetails()

      expect(mockTenantStore.createTenant).toHaveBeenCalledWith(formData)
      expect(modalController.dismiss).toHaveBeenCalledWith(formData, 'save')
    })

    it('calls updateTenant and dismisses when mode is edit and form is valid', async () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'edit'
        }
      })

      const formData = {
        name: 'existing-tenant',
        displayName: 'Existing Tenant'
      }

      wrapper.vm.formData = formData
      wrapper.vm.isFormValid = true
      wrapper.vm.tenantForm = {
        validateAllFields: vi.fn().mockReturnValue(true)
      }

      mockTenantStore.updateTenant.mockResolvedValue(true)

      await wrapper.vm.saveDetails()

      expect(mockTenantStore.updateTenant).toHaveBeenCalledWith('', formData)
      expect(modalController.dismiss).toHaveBeenCalledWith(formData, 'save')
    })
  })

  describe('Styling', () => {
    it('applies correct styles to cancel button', () => {
      const wrapper = mount(TenantDetails, {
        props: {
          mode: 'create'
        }
      })

      const cancelButton = wrapper.find('.cancel-color')
      expect(cancelButton.classes()).toContain('cancel-color')
    })
  })
})