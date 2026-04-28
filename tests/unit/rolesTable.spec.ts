import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import RolesTable from '../../src/components/tables/RolesTable.vue'
import TableHeader from '../../src/components/shared/TableHeader.vue'
import RolesListTableRow from '../../src/components/tables/RolesListTableRow.vue'
import { createTestingPinia } from '@pinia/testing'
import { useAppStore } from '../../src/store/app'
import { useRolesStore } from '../../src/store/roles'

// Mock the Ionic components
vi.mock('@ionic/vue', () => ({
  IonCard: {
    template: '<div class="ion-card"><slot></slot></div>',
  },
  IonCardHeader: {
    template: '<div class="ion-card-header"><slot></slot></div>',
  },
  IonCardContent: {
    template: '<div class="ion-card-content"><slot></slot></div>',
  },
  IonSearchbar: {
    template: '<div class="ion-searchbar"><input /></div>',
  },
  IonGrid: {
    template: '<div class="ion-grid"><slot></slot></div>',
  },
  IonRow: {
    template: '<div class="ion-row"><slot></slot></div>',
  },
  IonCol: {
    template: '<div class="ion-col"><slot></slot></div>',
  },
}))

// Mock child components
vi.mock('../../src/components/shared/TableHeader.vue', () => ({
  default: {
    template: '<div class="table-header-mock" data-testid="table-header"></div>',
    props: ['columns'],
  },
}))

vi.mock('../../src/components/tables/RolesListTableRow.vue', () => ({
  default: {
    template: '<div class="roles-list-table-row-mock" data-testid="role-row"></div>',
    props: ['role', 'columns'],
  },
}))

describe('RolesTable.vue', () => {
  let wrapper
  let appStore
  let rolesStore

  const mockRoles = [
    { id: '1', roleName: 'Admin', description: 'Admin role', organization: 'Org A' },
    { id: '2', roleName: 'User', description: 'User role', organization: 'Org B' },
    { id: '3', roleName: 'Manager', description: 'Manager role', organization: 'Org C' },
  ]

  beforeEach(() => {
    // Create a fresh Pinia instance for each test
    const pinia = createTestingPinia({
      createSpy: vi.fn,
      stubActions: false,
    })

    appStore = useAppStore(pinia)
    rolesStore = useRolesStore(pinia)

    // Mock store actions and getters
    rolesStore.roles = []
    rolesStore.getRoles = []
    rolesStore.fetchRoles = vi.fn().mockResolvedValue(mockRoles)

    wrapper = mount(RolesTable, {
      global: {
        plugins: [pinia],
        stubs: {
          TableHeader: true,
          RolesListTableRow: true,
        },
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('displays the table header with correct columns', () => {
    const expectedColumns = [
      { id: '1', displayName: '', sortable: false, field: 'toggle', size: 1.5 },
      {
        id: '2',
        displayName: 'Role Name',
        sortable: false,
        field: 'displayName',
        size: 3,
      },
      {
        id: '3',
        displayName: 'Organization',
        sortable: false,
        field: 'organizationName',
        size: 3,
      },
    ]

    const tableHeader = wrapper.findComponent(TableHeader)
    expect(tableHeader.exists()).toBe(true)
    expect(tableHeader.props('columns')).toEqual(expectedColumns)
  })

  it('fetches roles on mount', async () => {
    // Verify loading is set to true initially
    expect(appStore.setLoading).toHaveBeenCalledWith(true)

    // Verify fetchRoles was called
    expect(rolesStore.fetchRoles).toHaveBeenCalled()

    // Simulate roles being loaded
    rolesStore.$patch({ roles: mockRoles })

    // Wait for all promises to resolve
    await flushPromises()

    // Verify loading is set to false after data is loaded
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('displays role rows when roles are available', async () => {
    // Set mock roles
    rolesStore.roles = mockRoles
    await wrapper.vm.$nextTick()

    const roleRows = wrapper.findAllComponents(RolesListTableRow)
    expect(roleRows.length).toBe(3)
  })

  it('displays "No Roles found" message when no roles are available', async () => {
    // Set empty roles
    rolesStore.roles = []
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('No Roles found')
  })

  it('passes the correct props to each RolesListTableRow', async () => {
    // Set mock roles
    rolesStore.roles = mockRoles
    await wrapper.vm.$nextTick()

    const roleRows = wrapper.findAllComponents(RolesListTableRow)
    expect(roleRows.length).toBe(3)

    const expectedColumns = [
      {
        displayName: '',
        field: 'toggle',
        id: '1',
        size: 1.5,
        sortable: false,
      },
      {
        displayName: 'Role Name',
        field: 'displayName',
        id: '2',
        size: 3,
        sortable: false,
      },
      {
        displayName: 'Organization',
        field: 'organizationName',
        id: '3',
        size: 3,
        sortable: false,
      },
    ]

    // Check props of first row
    expect(roleRows[0].props('role')).toEqual(mockRoles[0])
    expect(roleRows[0].props('columns')).toEqual(expectedColumns)

    // Check props of second row
    expect(roleRows[1].props('role')).toEqual(mockRoles[1])
    expect(roleRows[1].props('columns')).toEqual(expectedColumns)
  })

  it('handles search functionality with searchbar', async () => {
    // This would ideally test the search functionality
    // However, the current component doesn't seem to have search implementation in the script
    // You would need to add search functionality to make this test pass

    const searchbar = wrapper.find('.ion-searchbar')
    expect(searchbar.exists()).toBe(true)

    // If search functionality was implemented, you would test it like:
    // await searchbar.setValue('Admin');
    // await searchbar.trigger('ionInput');
    // await flushPromises();
    // expect filtered results...
  })
})
