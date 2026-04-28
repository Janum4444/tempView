import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ApplicationList from '../../src/views/ApplicationList.vue'
import { useApplicationStore } from '../../src/store/applications'
import { useAuthStore } from '../../src/store/auth'
import { useAppStore } from '../../src/store/app'

describe('ApplicationList.vue', () => {
  let wrapper
  let applicationStore
  let authStore
  let appStore

  // Mock data
  const mockApplications = [
    {
      id: 'app1',
      name: 'test-app-1',
      displayName: 'Test Application 1',
      clientId: 'client-123',
      applicationType: 'web',
    },
    {
      id: 'app2',
      name: 'test-app-2',
      displayName: 'Test Application 2',
      clientId: 'client-456',
      applicationType: 'native',
    },
  ]

  beforeEach(() => {
    // Create a pinia testing instance
    const pinia = createTestingPinia({
      createSpy: vi.fn,
    })

    // Get store instances
    applicationStore = useApplicationStore(pinia)
    authStore = useAuthStore(pinia)
    appStore = useAppStore(pinia)

    // Set up store mocks
    vi.mocked(applicationStore.fetchApplications).mockResolvedValue()
    applicationStore.applications = [...mockApplications]
    applicationStore.getApplications = [...mockApplications]

    // Mount component with mocks
    wrapper = mount(ApplicationList)
  })

  it('renders the component correctly', () => {
    // Since $t is mocked to return the key, we expect the keys here
    expect(wrapper.find('h1').text()).toBe('applicationList')
    expect(wrapper.find('p').text()).toBe('applicationListDescription')
    // Check for table header and rows
    expect(wrapper.findComponent({ name: 'TableHeader' }).exists()).toBe(true)
    expect(wrapper.findAllComponents({ name: 'ApplicationListTableRow' }).length).toBe(2)
  })

  it('does not fetch applications if already loaded', async () => {
    // Reset mock to test behavior
    vi.mocked(applicationStore.fetchApplications).mockClear()

    // Re-mount component
    const newWrapper = mount(ApplicationList)

    // Applications already in store, so fetchApplications shouldn't be called
    expect(applicationStore.applications.length).toBeGreaterThan(0)
    expect(applicationStore.fetchApplications).not.toHaveBeenCalled()
  })

  it('filters applications when search term changes', async () => {
    // Find the search input and trigger an input event
    // spy on wrapper sortBy method
    const searchbar = wrapper.findComponent({ name: 'ion-searchbar' })
    const spyOn = vi.spyOn(wrapper.vm as any, 'filterApplications')
    const searchTerm = 'test-app-1'

    // Simulate search input
    await searchbar.trigger('ionInput', { detail: { value: searchTerm } })

    // Check if the store method was called with the correct search term
    expect(spyOn).toHaveBeenCalled()
  })

  it('sorts applications when table header emits update:sort', async () => {
    // Get the TableHeader component
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })

    // Emit the update:sort event with column 'name'
    await tableHeader.vm.$emit('update:sort', 'name')

    // Check that store methods were called correctly
    expect(appStore.setLoading).toHaveBeenCalledWith(true)
    expect(applicationStore.setSortBy).toHaveBeenCalledWith('name')
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('updates visibleApplicationList when applications change', async () => {
    // Update the applications in the store
    const updatedApplications = [
      {
        id: 'app3',
        name: 'test-app-3',
        displayName: 'Test Application 3',
        clientId: 'client-789',
        classification: 'MODERN',
      },
    ]

    applicationStore.applications = updatedApplications
    applicationStore.getApplications = updatedApplications

    // Trigger the watcher
    await flushPromises()

    // Check if visibleApplicationList was updated
    expect(wrapper.vm.visibleApplicationList).toEqual([
      { ...updatedApplications[0], applicationType: 'Modern' },
    ])
  })

  it('sets correct columns configuration', () => {
    const expectedColumns = [
      { id: 'name', displayName: 'Name', field: 'name', size: 2, sortable: true },
      {
        id: 'displayName',
        displayName: 'Display Name',
        field: 'displayName',
        size: 1.5,
        sortable: true,
      },
      {
        id: 'applicationId',
        displayName: 'Application ID',
        field: 'clientId',
        size: 2.5,
        sortable: true,
      },
      {
        id: 'applicationType',
        displayName: 'Application Type',
        field: 'applicationType',
        size: 1.5,
        sortable: true,
      },
    ]

    expect(wrapper.vm.columns).toEqual(expectedColumns)
  })

  it('displays no applications message when list is empty', async () => {
    // Update the applications to an empty array
    applicationStore.applications = []
    applicationStore.getApplications = []

    // Trigger the watcher
    await flushPromises()

    // Check for the no applications message
    const noAppsMessage = wrapper.find('ion-col p')
    expect(noAppsMessage.exists()).toBe(true)
    expect(noAppsMessage.text()).toBe('noApplicationsFound')
  })
})
