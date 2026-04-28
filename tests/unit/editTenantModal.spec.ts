import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import EditTenantModal from '../../src/components/modals/tenant/EditTenantModal.vue'
import { alertController, modalController } from '@ionic/vue'
import { createTestingPinia } from '@pinia/testing'

// Mock ionic modal + toast
vi.mock('@ionic/vue', async () => {
  const actual: any = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn(),
    },
    toastController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
      }),
    },
    alertController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
      }),
    },
  }
})

describe('EditTenantModal.vue', () => {
  let wrapper: any
  let tenantsStore: any

  beforeEach(() => {
    wrapper = mount(EditTenantModal, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            initialState: {
              tenants: {
                currentTenant: {
                  id: '123',
                  name: 'Test Tenant',
                  displayName: 'Display Name',
                  notificationName: 'Notify',
                  emailSenderAddress: 'test@email.com',
                  cognitoUserpoolId: 'pool123',
                  subdomain: 'testsub',
                  primaryColor: '#fff',
                  secondaryColor: '#000',
                },
              },
            },
          }),
        ],
        stubs: [
          'ion-header',
          'ion-toolbar',
          'ion-title',
          'ion-button',
          'ion-icon',
          'ion-content',
          'ion-card',
          'ion-label',
          'ion-subtitle',
          'ion-footer',
        ],
      },
    })

    tenantsStore = wrapper.vm.tenantsStore
  })

  it('closes modal directly if no changes', async () => {
    expect(wrapper.vm.dirty).toBe(false)

    await wrapper.vm.closeModal()
    expect(modalController.dismiss).toHaveBeenCalled()
    expect(alertController.create).not.toHaveBeenCalled()
  })

  it('opens alert if there are unsaved changes', async () => {
    const updatedData = { ...wrapper.vm.currentData, displayName: 'Changed Name' }
    wrapper.vm.handleFormUpdate(updatedData)
    await flushPromises()

    expect(wrapper.vm.dirty).toBe(true)
    await wrapper.vm.closeModal()

    expect(alertController.create).toHaveBeenCalled()
    const alertArgs = alertController.create.mock.calls[0][0]
    expect(alertArgs.header).toBe('Confirm')
    expect(alertArgs.buttons.length).toBe(2)
  })

  it('executes confirm handler from alert and dismisses modal', async () => {
    const updatedData = { ...wrapper.vm.currentData, subdomain: 'changed-subdomain' }
    wrapper.vm.handleFormUpdate(updatedData)
    await flushPromises()

    await wrapper.vm.closeModal()
    const alertArgs = alertController.create.mock.calls[0][0]
    const confirmBtn = alertArgs.buttons.find((b: any) => b.role === 'confirm')

    await confirmBtn.handler()
    expect(modalController.dismiss).toHaveBeenCalled()
  })

  it('calls store updateTenant when valid data', async () => {
    await wrapper.vm.updateTenant()
    expect(tenantsStore.updateTenant).toHaveBeenCalledWith('123', {
      displayName: 'Display Name',
      emailSenderAddress: 'test@email.com',
      subdomain: 'testsub',
    })
  })
})
