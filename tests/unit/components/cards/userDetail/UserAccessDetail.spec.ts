import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserAccessDetail from '../../../../../src/components/cards/userDetail/UserAccessDetail.vue'
import { useUsersStore } from '../../../../../src/store/users'
import { useUserCreationStore } from '../../../../../src/store/userCreation'
import { useAuthStore } from '../../../../../src/store/auth'
import ManageRolesModal from '../../../../../src/components/modals/user/ManageRolesModal.vue'
import { modalController } from '@ionic/vue'

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        onDidDismiss: vi.fn().mockResolvedValue({}),
      }),
    },
    alertController: {
      create: vi.fn().mockResolvedValue({ present: vi.fn() }),
    },
  }
})

vi.mock('@/locale/i18n', () => ({
  default: {
    global: {
      t: (key: string) => key,
    },
  },
}))

describe('UserAccessDetail.vue', () => {
  let wrapper: any
  let usersStore: any
  let userCreationStore: any
  let authStore: any

  beforeEach(() => {
    const pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        users: {
          currentUser: { id: 'user1', username: 'testuser', rules: [] },
        },
        userCreation: {
          updateData: [],
        },
        auth: {
          tenantId: 'tenant1',
        },
        vendorFlags: {
          isFeatureEnabled: () => 'on'
        }
      }
    })

    usersStore = useUsersStore()
    userCreationStore = useUserCreationStore()
    authStore = useAuthStore()

    // Mock store methods that are called on mount or during interaction
    usersStore.fetchUserContextByUserId.mockResolvedValue()
    usersStore.fetchLegacyUserByAppId.mockResolvedValue()
    usersStore.getCurrentLegacyUsersByApplicationId.mockReturnValue({ user: {} })

    wrapper = mount(UserAccessDetail, {
      global: {
        plugins: [pinia],
        stubs: {
          SystemManagedRoles: true,
          TableHeader: true,
          CustomSelect: true,
          IonCard: true,
          IonCardHeader: true,
          IonCardTitle: true,
          IonCardContent: true,
          IonGrid: true,
          IonRow: true,
          IonCol: true,
          IonButton: true,
          IonCheckbox: true,
          IonSearchbar: true,
          IonSpinner: true
        },
        mocks: {
          $t: (msg: string) => msg,
        }
      }
    })
  })

  it('renders correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('ion-card-title-stub').exists()).toBe(true)
  })

  it('triggers ManageRolesModal when manageRoles button is clicked', async () => {
    // Wait for initial load
    await wrapper.vm.$nextTick()
    
    // Simulate clicking the Manage Roles button (which was previously quickAddRole)
    // We can call the component method directly for this test
    await wrapper.vm.manageRoles()
    
    // Check if modalController.create was called with ManageRolesModal component
    expect(modalController.create).toHaveBeenCalledWith({
      component: ManageRolesModal,
      cssClass: 'xxlarge',
      backdropDismiss: false,
    })
  })
})
