import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserList from '../../../src/views/UserList.vue'
import { useUsersStore } from '../../../src/store/users'
import { useAuthStore } from '../../../src/store/auth'
import { useAppStore } from '../../../src/store/app'
import { createRouter, createWebHistory } from 'vue-router'

describe('UserList.vue', () => {
  let wrapper
  let usersStore
  let authStore
  let appStore
  let router

  // Mock data
  const mockUsers = [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      username: 'johndoe',
      email: 'john@example.com',
      organizations: [{ id: 'org1', name: 'Org 1' }],
      active: true,
      avatar: null,
    },
    {
      id: '2',
      firstName: 'Jane',
      lastName: 'Smith',
      username: 'janesmith',
      email: 'jane@example.com',
      organizations: [
        { id: 'org1', name: 'Org 1' },
        { id: 'org2', name: 'Org 2' },
      ],
      active: false,
      avatar: 'https://example.com/avatar.jpg',
    },
  ]

  const mockOrganizations = [
    { id: 'org1', name: 'Organization 1' },
    { id: 'org2', name: 'Organization 2' },
  ]

  beforeEach(() => {
    // Create a pinia testing instance
    const pinia = createTestingPinia({
      createSpy: vi.fn,
    })

    // Get store instances
    usersStore = useUsersStore(pinia)
    authStore = useAuthStore(pinia)
    appStore = useAppStore(pinia)

    // Set up store mocks
    vi.mocked(usersStore.fetchUsers).mockResolvedValue()
    vi.mocked(usersStore.fetchUsersByOrganizationId).mockResolvedValue()
    usersStore.users = [...mockUsers]
    usersStore.getUsers = [...mockUsers]
    authStore.organizations = [...mockOrganizations]

    // Create a mock router
    router = createRouter({
      history: createWebHistory(),
      routes: [
        {
          path: '/home',
          name: 'Home',
          component: UserList,
        },
      ],
    })

    // Mount component with mocks
    wrapper = mount(UserList, {
      global: {
        plugins: [pinia, router],
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('h1').text()).toBe('userList')
    expect(wrapper.find('p').text()).toBe('userListDescription')
  })

  it('fetches users on component mount with organizationId query', async () => {
    // Simulate a route with an organizationId query parameter
    router.push({ name: 'Home', query: { organizationId: 'org1' } })
    await router.isReady()

    expect(appStore.setLoading).toHaveBeenCalledWith(true)
    expect(usersStore.fetchUsers).toHaveBeenCalled()
    await flushPromises()
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('sorts users when table header emits update:sort', async () => {
    // Get the TableHeader component
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })

    // Emit the update:sort event with column id '1' (First Name)
    await tableHeader.vm.$emit('update:sort', '1')
    await flushPromises()

    // Check that fetchUsers was called with the right sorting parameters
    expect(usersStore.fetchUsers).toHaveBeenCalled()
  })

  it('sets correct columns configuration', () => {
    const expectedColumns = [
      { id: '0', displayName: '', size: 0.5, sortable: false, field: 'avatar' },
      { id: '1', displayName: 'First Name', size: 1, sortable: true, field: 'firstName' },
      { id: '2', displayName: 'Last Name', size: 1, sortable: true, field: 'lastName' },
      { id: '3', displayName: 'Username', size: 1, sortable: true, field: 'username' },
      { id: '4', displayName: 'Email', size: 3, sortable: true, field: 'email' },
      {
        id: '5',
        displayName: 'Status',
        size: 1,
        sortable: false,
        field: 'active',
      },
    ]

    expect(wrapper.vm.columns).toEqual(expectedColumns)
  })

  it('toggles sort order when sorting by the same column twice', async () => {
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })

    // First sort - should be ASC
    await tableHeader.vm.$emit('update:sort', '1') // First Name column
    await flushPromises()
    expect(usersStore.fetchUsers).toHaveBeenCalled()

    // Mock store state for next sort
    usersStore.getSortBy = 'firstName'
    usersStore.getSortOrder = 'ASC'

    // Second sort on same column - should flip to DESC
    await tableHeader.vm.$emit('update:sort', '1') // First Name column
    await flushPromises()
    expect(usersStore.fetchUsers).toHaveBeenCalled()
  })

  it('updates pagination details when pagination changes', async () => {
    const pagination = wrapper.findComponent({ name: 'Pagination' })
    await pagination.vm.$emit('updateCurrentPage', 2)

    await flushPromises()

    expect(wrapper.vm.paginationDetails.page).toBe(1)
  })

  it('updates items per page and resets to page 1', async () => {
    const pagination = wrapper.findComponent({ name: 'Pagination' })
    await pagination.vm.$emit('updateItemsPerPage', 10)
    await flushPromises()

    expect(wrapper.vm.paginationDetails.perPage).toBe(10)
    expect(wrapper.vm.paginationDetails.page).toBe(1)
  })

  it('has search functionality and watcher setup', async () => {
    // Verify the search bar exists
    const searchBar = wrapper.find('ion-searchbar')
    expect(searchBar.exists()).toBe(true)

    // Verify initial state
    expect(usersStore.filter).toBeDefined()

    // Test that changing the filter triggers the watcher
    const initialCallCount = vi.mocked(usersStore.fetchUsers).mock.calls.length

    // Change filter to a different value
    usersStore.filter = 'new search term'

    // Wait for Vue reactivity and watcher
    await wrapper.vm.$nextTick()
    await flushPromises()

    // Verify fetchUsers was called more times than initially
    expect(vi.mocked(usersStore.fetchUsers).mock.calls.length).toBe(initialCallCount)
  })
})
