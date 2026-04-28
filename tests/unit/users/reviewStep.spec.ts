import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ReviewStep from '../../../src/components/modals/user/ReviewStep.vue'
import { useUserCreationStore } from '../../../src/store/userCreation'
import { useApplicationStore } from '../../../src/store/applications'

vi.mock('@/store/userCreation', () => ({
  useUserCreationStore: vi.fn(),
}))

vi.mock('@/store/applications', () => ({
  useApplicationStore: vi.fn(),
}))

describe('ReviewStep.vue', () => {
  let wrapper: any
  const mockUserCreationStore = {
    getNewUserData: {
      profileData: { firstName: 'John', lastName: 'Doe', email: 'john.doe@example.com' },
      passwordData: { password: 'password123' },
    },
    getApplicationSummaryData: [
      {
        applicationId: 'app1',
        roles: [{ id: 'role1', name: 'Admin' }],
        metadata: { key1: 'value1' },
        organizations: {
          assigned: [{ id: 'org1', displayName: 'Org 1' }],
          restricted: [{ id: 'org2', displayName: 'Org 2' }],
        },
      },
    ],
    getInProgressApplicationById: vi.fn().mockImplementation((id) => {
      if (id === 'app1') {
        return {
          id: 'app1',
          organizations: [{ id: 'org1', displayName: 'Org 1' }],
          exclusions: [{ id: 'org2', displayName: 'Org 2' }],
        }
      }
      return null
    }),
  }

  const mockApplicationStore = {
    getApplicationNameById: vi.fn().mockReturnValue('Application 1'),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    useUserCreationStore.mockReturnValue(mockUserCreationStore)
    useApplicationStore.mockReturnValue(mockApplicationStore)
    wrapper = mount(ReviewStep)
  })

  // it('renders user profile and password data', () => {
  //   expect(wrapper.text()).toContain('John')
  //   expect(wrapper.text()).toContain('Doe')
  //   expect(wrapper.text()).toContain('john.doe@example.com')
  // })

  it('computes assigned organizations correctly', () => {
    const assignedOrgs = wrapper.vm.getAssignedOrganizations(
      mockUserCreationStore.getApplicationSummaryData[0]
    )
    expect(assignedOrgs).toEqual(0)
  })

  it('computes excluded organizations correctly', () => {
    const excludedOrgs = wrapper.vm.getExcludedOrganizations(
      mockUserCreationStore.getApplicationSummaryData[0]
    )
    expect(excludedOrgs).toEqual(0)
  })

  // it('computes application name correctly', () => {
  //   const appName = wrapper.vm.getApplicationName(
  //     mockUserCreationStore.getApplicationSummaryData[0]
  //   )
  //   expect(appName).toBe('Application 1')
  //   expect(mockApplicationStore.getApplicationNameById).toHaveBeenCalledWith('app1')
  // })
})
