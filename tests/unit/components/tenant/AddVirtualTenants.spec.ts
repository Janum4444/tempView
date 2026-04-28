import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AddVirtualTenants from './../../../../src/components/tenant/AddVirtualTenants.vue';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonButtons, IonIcon, IonItem, IonLabel, IonInput, IonFooter, IonCard, modalController, toastController } from '@ionic/vue'
import { addCircleOutline, removeCircleOutline } from 'ionicons/icons'

// Mock the dependencies
vi.mock('vue-i18n', () => ({
  useI18n: vi.fn(() => ({
    t: (key: string) => key
  }))
}))

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn()
    },
    toastController: {
      create: vi.fn(() => Promise.resolve({
        present: vi.fn(() => Promise.resolve())
      }))
    }
  }
})

describe('AddVirtualTenants Component', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(AddVirtualTenants, {
      global: {
        components: {
          IonContent,
          IonHeader,
          IonTitle,
          IonToolbar,
          IonButton,
          IonButtons,
          IonIcon,
          IonItem,
          IonLabel,
          IonInput,
          IonFooter,
          IonCard
        },
        mocks: {
          $t: (key: string) => key
        }
      }
    })
  })

  it('renders correctly', () => {
    expect(wrapper.findComponent(IonHeader).exists()).toBe(true)
    expect(wrapper.findComponent(IonContent).exists()).toBe(true)
    expect(wrapper.findComponent(IonFooter).exists()).toBe(true)
    expect(wrapper.find('ion-title').text()).toBe('AddVirtualTenants.title')
  })

  it('initializes with one empty tenant field', () => {
    expect(wrapper.vm.tenants).toEqual([''])
    expect(wrapper.findAllComponents(IonInput).length).toBe(1)
  })

  describe('Tenant Management', () => {

    it('only shows add button on the last tenant field', async () => {
      // Initial state - one field
      let addButtons = wrapper.findAllComponents(IonIcon).filter(i => i.props('icon') === addCircleOutline)
      let removeButtons = wrapper.findAllComponents(IonIcon).filter(i => i.props('icon') === removeCircleOutline)
      
      expect(addButtons.length).toBe(1)
      expect(removeButtons.length).toBe(0)

      // Add a second field
      await wrapper.vm.addTenant()
      await wrapper.vm.$nextTick()
      
      addButtons = wrapper.findAllComponents(IonIcon).filter(i => i.props('icon') === addCircleOutline)
      removeButtons = wrapper.findAllComponents(IonIcon).filter(i => i.props('icon') === removeCircleOutline)
      
      expect(addButtons.length).toBe(1) // Only on last field
      expect(removeButtons.length).toBe(2) // On both fields
    })

    it('removes a tenant field when remove button is clicked', async () => {
      // Add two fields
      await wrapper.vm.addTenant()
      expect(wrapper.vm.tenants.length).toBe(2)
      
      // Remove the second field
      await wrapper.vm.removeTenant(1)
      expect(wrapper.vm.tenants.length).toBe(1)
    })

    it('does not remove the last tenant field', async () => {
      // Try to remove the only field
      await wrapper.vm.removeTenant(0)
      expect(wrapper.vm.tenants.length).toBe(1)
    })
  })

  describe('Modal Interactions', () => {
    it('calls modalController.dismiss with null when cancel is called', async () => {
      await wrapper.vm.cancel()
      expect(modalController.dismiss).toHaveBeenCalledWith(null, 'cancel')
    })

    it('calls modalController.dismiss with valid tenants when confirm is called with valid data', async () => {
      // Set valid tenant names
      wrapper.vm.tenants = ['Tenant 1', 'Tenant 2']
      await wrapper.vm.confirm()
      
      expect(modalController.dismiss).toHaveBeenCalledWith(['Tenant 1', 'Tenant 2'], 'confirm')
    })

  })

  describe('UI Interactions', () => {
    it('updates tenant name when input is changed', async () => {
      const input = wrapper.findComponent(IonInput)
      await input.setValue('New Tenant')
      
      expect(wrapper.vm.tenants[0]).toBe('New Tenant')
    })

    it('closes modal when close button is clicked', async () => {
      const closeButton = wrapper.findAllComponents(IonButton).find(b => b.props('fill') === 'clear')
      await closeButton.trigger('click')
      
      expect(modalController.dismiss).toHaveBeenCalledWith(null, 'cancel')
    })
  })

  describe('onWillDismiss', () => {
    it('handles confirm event correctly', () => {
      const mockEvent = {
        detail: {
          role: 'confirm',
          data: ['Tenant 1', 'Tenant 2']
        }
      } as unknown as CustomEvent
      
      wrapper.vm.onWillDismiss(mockEvent)
      expect(wrapper.vm.isModalOpen).toBe(false)
    })

    it('handles cancel event correctly', () => {
      const mockEvent = {
        detail: {
          role: 'cancel'
        }
      } as unknown as CustomEvent
      
      wrapper.vm.onWillDismiss(mockEvent)
      expect(wrapper.vm.isModalOpen).toBe(false)
    })
  })
})