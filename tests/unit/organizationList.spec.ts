import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import OrganizationList from '../../src/views/OrganizationList.vue'

import { useOrganizationsStore } from '../../src/store/organizations'
import { useAuthStore } from '../../src/store/auth'
import { useAppStore } from '../../src/store/app'
import { useApplicationStore } from '../../src/store/applications'

describe('OrganizationList.vue', () => {
  let wrapper
  let organizationStore
  let authStore
  let appStore
  let applicationStore

  // Mock data
  const mockOrganizations = [
    {
      id: 'org1',
      name: 'Organization 1',
      displayName: 'Org 1 Display',
      description: 'Description for Org 1',
      metadata: { key: '12345' },
      classification: 'Category A',
    },
    {
      id: 'org2',
      name: 'Organization 2',
      displayName: 'Org 2 Display',
      description: 'Description for Org 2',
      metadata: { key: '67890' },
      classification: 'Category B',
    },
  ]

  const mockApplications = [
    { id: 'app1', displayName: 'Application 1' },
    { id: 'app2', displayName: 'Application 2' },
  ]

  beforeEach(() => {
    // Create a pinia testing instance
    const pinia = createTestingPinia({
      createSpy: vi.fn,
    })

    // Get store instances
    organizationStore = useOrganizationsStore(pinia)
    authStore = useAuthStore(pinia)
    appStore = useAppStore(pinia)
    applicationStore = useApplicationStore(pinia)

    // Set up store mocks
    vi.mocked(organizationStore.fetchOrganizationsByTenantAndApp).mockResolvedValue()
    vi.mocked(applicationStore.fetchApplications).mockResolvedValue()
    organizationStore.currentOrganizationList = [...mockOrganizations]
    applicationStore.getApplications = [...mockApplications]

    // Mount component with mocks
    wrapper = mount(OrganizationList, {
      global: {
        plugins: [pinia],
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('h1').text()).toBe('organizations')
    expect(wrapper.find('p').text()).toBe('manageOrganizationAccess')
  })

  it('sets correct columns configuration', () => {
    const expectedColumns = [
      {
        id: '1',
        displayName: 'Name',
        field: 'displayName',
        size: 1.5,
        sortable: true,
      },
      {
        id: '2',
        displayName: 'Description',
        field: 'description',
        size: 1.5,
        sortable: true,
      },
      {
        id: '3',
        displayName: 'Classification',
        field: 'classification',
        size: 1.5,
        sortable: true,
      },
      {
        id: '4',
        displayName: 'Tenant',
        field: 'tenant.name',
        size: 1.5,
        sortable: true,
      },
      {
        id: '5',
        displayName: 'Additional Information (Optional)',
        field: 'metadata',
        size: 1.5,
        sortable: false,
      },
    ]

    expect(wrapper.vm.columns).toEqual(expectedColumns)
  })

  it('filters organizations when search input is provided', async () => {
    const searchBar = wrapper.find('ion-searchbar')
    await searchBar.trigger('ionInput', { detail: { value: 'Organization 1' } })
    await flushPromises()

    expect(appStore.setLoading).toHaveBeenCalledWith(true)
    expect(organizationStore.fetchOrganizationsByTenantAndApp).toHaveBeenCalledWith(
      authStore.getUserContextRoles,
      [authStore.getTenantId],
      null,
      ['virtualTenant'],
      null,
      10,
      0
    )
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('filters organizations by classification', async () => {
    const customSelect = wrapper.findAllComponents({ name: 'CustomSelect' })[1]
    await customSelect.vm.$emit('select-value', { name: 'Category A' })
    // click the apply filters button
    const applyButton = wrapper.find('ion-button')
    await applyButton.trigger('click')
    await flushPromises()

    expect(appStore.setLoading).toHaveBeenCalledWith(true)
    expect(organizationStore.fetchOrganizationsByTenantAndApp).toHaveBeenCalledWith(
      authStore.getUserContextRoles,
      [authStore.getTenantId],
      null,
      ['virtualTenant'],
      null,
      10,
      0
    )
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('sorts organizations when table header emits update:sort', async () => {
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })
    await tableHeader.vm.$emit('update:sort', 'displayName') // Sort by Display Name column
    await flushPromises()

    expect(appStore.setLoading).toHaveBeenCalledWith(true)
    expect(organizationStore.sortByField).toHaveBeenCalledWith('displayName')
    expect(appStore.setLoading).toHaveBeenCalledWith(false)
  })

  it('updates pagination details when pagination changes', async () => {
    const pagination = wrapper.findComponent({ name: 'Pagination' })
    await pagination.vm.$emit('updateCurrentPage', 2)
    await flushPromises()

    expect(organizationStore.organizationListPagination.page).toBe(2)
  })

  it('updates items per page and resets to page 1', async () => {
    const pagination = wrapper.findComponent({ name: 'Pagination' })
    await pagination.vm.$emit('updateItemsPerPage', 20)
    await flushPromises()

    expect(organizationStore.organizationListPagination.perPage).toBe(20)
    expect(organizationStore.organizationListPagination.page).toBe(1)
  })

  it('displays no organizations found message when list is empty', async () => {
    organizationStore.currentOrganizationList = []
    await wrapper.vm.$nextTick()

    const noOrganizationsMessage = wrapper.find('p')
    expect(noOrganizationsMessage.text()).toBe('manageOrganizationAccess')
  })
})
