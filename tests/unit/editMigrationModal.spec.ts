import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import EditMigrationModal from '../../src/components/modals/migration/EditMigrationModal.vue'
import { useJitStore } from '../../src/store/jit'
import { useApplicationStore } from '../../src/store/applications'
import { useAuthStore } from '../../src/store/auth'
import { modalController } from '@ionic/vue'

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        onDidDismiss: vi.fn().mockResolvedValue({ data: null }),
      }),
      dismiss: vi.fn(),
    },
  }
})
describe('EditMigrationModal.vue', () => {
  let wrapper: any
  let jitStore: any
  let applicationStore: any
  let authStore: any

  const mockMigration = {
    id: '1',
    name: 'Test Migration',
    asureIdentityEnabled: true,
    externalClientApplicationId: '123',
    externalClientApplicationName: 'Test App',
    migrationEnabled: false,
    nativeLoginCount: 10,
    jitStartDate: '2025-09-01',
    jitTerminationDate: '2025-09-30',
    originUri: 'https://example.com',
    tenantCompanyId: '1344',
    tenantId: '1344',
  }

  const mockT = (key: string) => {
    const translations: Record<string, string> = {
      createMigrationRequest: 'Create Migration Request',
      editMigration: 'Edit Migration',
      cancel: 'Cancel',
      submit: 'Submit',
      name: 'Name',
      asureIdentityEnabled: 'Asure Identity Enabled',
      application: 'Application',
      migrationEnabled: 'Migration Enabled',
      loginCount: 'Login Count',
      startDate: 'Start Date',
      endDate: 'End Date',
      originUri: 'Origin URI',
      tenantId: 'Tenant ID',
      selectAnApplication: 'Select an Application',
    }

    return translations[key] || key
  }

  beforeEach(() => {
    const pinia = createTestingPinia({ createSpy: vi.fn })
    jitStore = useJitStore()
    applicationStore = useApplicationStore()
    authStore = useAuthStore()

    jitStore.getMigrationApplications = [
      { externalClientApplicationName: 'Test App', externalClientApplicationId: '123' },
    ]
    applicationStore.getApplications = [{ clientId: '123', name: 'Test App' }]

    wrapper = mount(EditMigrationModal, {
      props: {
        mode: 'modify',
        migration: mockMigration,
      },
      global: {
        plugins: [pinia],
        mocks: {
          $t: mockT,
        },
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('ion-title').text()).toBe('Edit Migration')
  })

  it('renders fields with correct initial values', () => {
    const nameField = wrapper.find('input#name')
    expect(nameField.element.value).toBe(mockMigration.name)

    const toggleField = wrapper.find('ion-toggle#asureIdentityEnabled')
    expect(toggleField.element.checked).toBe(mockMigration.asureIdentityEnabled)

    const dateField = wrapper.find('input#jitStartDate')
    expect(dateField.element.value).toBe(mockMigration.jitStartDate)
  })

  it('disables fields marked as read-only in modify mode', () => {
    const nameField = wrapper.find('input#name')
    expect(nameField.attributes('disabled')).toBeDefined()
  })

  it('calls closeModal when cancel button is clicked', async () => {
    const closeModalSpy = vi.spyOn(wrapper.vm, 'closeModal')
    const cancelButton = wrapper.find('[data-testid="close-modal"]')
    expect(cancelButton.exists()).toBe(true)
    await cancelButton.trigger('click')
    await flushPromises() // Wait for any asynchronous operations
    expect(vi.mocked(modalController.dismiss)).toHaveBeenCalled()
  })

  it('formats date fields correctly for input', () => {
    const startDateField = wrapper.find('input#jitStartDate')
    expect(startDateField.element.value).toBe('2025-09-01')

    const endDateField = wrapper.find('input#jitTerminationDate')
    expect(endDateField.element.value).toBe('2025-09-30')
  })
})
