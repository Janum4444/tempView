import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ManageRolesModal from '../../../../../src/components/modals/user/ManageRolesModal.vue'
import { useApplicationStore } from '../../../../../src/store/applications'
import { useOrganizationsStore } from '../../../../../src/store/organizations'
import { useRolesStore } from '../../../../../src/store/roles'
import { useAuthStore } from '../../../../../src/store/auth'
import { useUserCreationStore } from '../../../../../src/store/userCreation'
import { useUsersStore } from '../../../../../src/store/users'

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn(),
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

describe('ManageRolesModal.vue', () => {
  let wrapper: any
  let userCreationStore: any
  let applicationsStore: any
  let authStore: any
  let usersStore: any

  beforeEach(() => {
    const pinia = createTestingPinia({
      createSpy: vi.fn,
      initialState: {
        applications: {
          applicationsForUserCreation: [{ id: 'app1', name: 'App 1', displayName: 'App 1' }],
        },
        auth: {
          tenantId: 'tenant1',
        },
        users: {
          currentUser: { id: 'user1', username: 'testuser' },
          currentUserContext: ['role1'],
        },
        userCreation: {
          inProgressUserApplications: [
            { id: 'app1', roles: [], organizations: [{ id: 'org1' }], groups: [] }
          ],
        }
      }
    })

    userCreationStore = useUserCreationStore()
    applicationsStore = useApplicationStore()
    authStore = useAuthStore()
    usersStore = useUsersStore()

    userCreationStore.getInProgressApplicationById.mockReturnValue({
      id: 'app1',
      roles: [],
      organizations: [{ id: 'org1', displayName: 'Org 1', classification: 'company' }],
      groups: []
    })

    wrapper = mount(ManageRolesModal, {
      global: {
        plugins: [pinia],
        stubs: {
          BaseModal: {
            template: '<div><slot name="content"></slot><slot name="footer"></slot></div>'
          },
          CustomSelect: true,
          IonButton: true,
          IonList: true,
          IonItem: true,
          IonLabel: true,
          IonIcon: true,
          IonText: true,
          TextButton: true
        }
      }
    })
  })

  it('renders correctly', () => {
    expect(wrapper.exists()).toBe(true)
    // Check if Application select is present
    const selects = wrapper.findAllComponents({ name: 'CustomSelect' })
    expect(selects.length).toBeGreaterThan(0)
  })

  it('assigns role correctly and calls updateUserWithUserContext', async () => {
    userCreationStore.updateUserWithUserContext.mockResolvedValue({})
    
    // Simulate setting an app
    wrapper.vm.selectedAppId = 'app1'
    wrapper.vm.selectedRoles = [{ id: 'role1', name: 'Role 1', organization: { id: 'org1' } }]
    
    await wrapper.vm.assignRole()
    
    expect(userCreationStore.createApplicationSummaryObject).toHaveBeenCalledWith('app1')
    expect(userCreationStore.updateUserWithUserContext).toHaveBeenCalled()
    expect(userCreationStore.updateUserWithUserContext.mock.calls[0][0]).toEqual(['role1']) // userContextRoleIds
    expect(userCreationStore.updateUserWithUserContext.mock.calls[0][1]).toBe('user1') // userId
  })
})
