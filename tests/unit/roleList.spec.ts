import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import RolePage from '../../src/views/RolePage.vue'
import { useAuthStore } from '../../src/store/auth'
import { useApplicationStore } from '../../src/store/applications'

describe('RolePage.vue', () => {
  let wrapper: any
  let authStore: ReturnType<typeof useAuthStore>

  beforeEach(() => {

    const pinia = createTestingPinia({
      createSpy: vi.fn,
      stubActions: false,
    })

    authStore = useAuthStore()

    authStore.getUserOrganizationAssignments = vi.fn(() => Promise.resolve([]))
    const applicationsStore = useApplicationStore()
    applicationsStore.fetchApplications = vi.fn(() => Promise.resolve([]))
   
    wrapper = mount(RolePage, {
      global: {
        plugins: [pinia],
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
  })

  afterEach(() => {
    wrapper?.unmount()
    vi.clearAllMocks()
  })

  it('renders header and description correctly', () => {
    expect(wrapper.find('h1').text()).toBe('roles')
    expect(wrapper.find('.page-subtitle').text()).toBe('roleDescription')
  })

  it('renders RoleListTableRecordRow for each paginated role', async () => {
    await wrapper.setData({
      roles: [
        { id: 1, roleName: 'Admin', application: 'App A', organization: 'Org X' },
        { id: 2, roleName: 'User', application: 'App B', organization: 'Org Y' },
      ],
    })
    await flushPromises()
    const rows = wrapper.findAllComponents({ name: 'RoleListTableRecordRow' })
    expect(rows.length).toBe(wrapper.vm.paginatedRoles.length)
    expect(rows.length).toBe(2)
  })
})
