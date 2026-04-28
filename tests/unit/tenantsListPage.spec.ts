import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import TenantsListPage from '../../src/views/TenantsListPage.vue'
import { useTenantsStore } from '../../src/store/tenants'

describe('TenantsListPage.vue', () => {
  let wrapper: any
  let tenantsStore: ReturnType<typeof useTenantsStore>

  // Mock data
  const mockTenants = [
    {
      id: 'tenant1',
      name: 'Tenant One',
      displayName: 'Tenant One Display',
      emailSenderAddress: 'one@email.com',
      subDomain: 'one',
    },
    {
      id: 'tenant2',
      name: 'Tenant Two',
      displayName: 'Tenant Two Display',
      emailSenderAddress: 'two@email.com',
      subDomain: 'two',
    },
  ]

  beforeEach(async () => {
    const pinia = createTestingPinia({
      createSpy: vi.fn,
      stubActions: false,
    })

    tenantsStore = useTenantsStore(pinia)

    // Mock store actions
    tenantsStore.fetchTenants = vi.fn().mockResolvedValue(undefined)
    tenantsStore.updatePageInformation = vi.fn().mockResolvedValue(undefined)

    // Set initial state/getters
    tenantsStore.tenants = mockTenants
    tenantsStore.currentTenantList = mockTenants
    tenantsStore.tenantListPagination = {
      total: 2,
      page: 1,
      pageCount: 1,
      perPage: 10,
    }
    tenantsStore.sortField = 'name'
    tenantsStore.sortOrder = 'ASC'
    tenantsStore.filter = ''
    tenantsStore.filterBy = ''

    wrapper = mount(TenantsListPage, {
      global: {
        plugins: [pinia],
        stubs: {
          TableHeader: true,
          TenantListTableRow: true,
          Pagination: true,
        },
      },
    })
    await flushPromises()
  })

  it('renders TableHeader and correct number of TenantListTableRow components', () => {
    expect(wrapper.findComponent({ name: 'TableHeader' }).exists()).toBe(true)
    expect(wrapper.findAllComponents({ name: 'TenantListTableRow' }).length).toBe(mockTenants.length)
  })

  it('calls fetchTenants on mount', () => {
    expect(tenantsStore.fetchTenants).toHaveBeenCalled()
  })


  it('displays no tenants message when list is empty', async () => {
    tenantsStore.tenants = []
    await flushPromises()
    const noTenantsMessage = wrapper.find('ion-col p')
    expect(noTenantsMessage.exists()).toBe(true)
    expect(noTenantsMessage.text()).toBe('noTenantFound')
  })

  it('handles pagination events', async () => {
    tenantsStore.updatePageInformation = vi.fn().mockResolvedValue(undefined)
    const pagination = wrapper.findComponent({ name: 'Pagination' })
    // Simulate page change
    await pagination.vm.$emit('updateCurrentPage', 2)
    expect(tenantsStore.updatePageInformation).toHaveBeenCalled()
    // Simulate items per page change
    await pagination.vm.$emit('updateItemsPerPage', 20)
    expect(tenantsStore.updatePageInformation).toHaveBeenCalled()
  })

  it('renders TableHeader with actionsColumn prop', () => {
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })
    expect(tableHeader.props('actionsColumn')).toBe(true)
  })

  it('passes correct columns prop to TableHeader and TenantListTableRow', () => {
    const tableHeader = wrapper.findComponent({ name: 'TableHeader' })
    expect(tableHeader.props('columns')).toEqual(wrapper.vm.columns)
    const row = wrapper.findComponent({ name: 'TenantListTableRow' })
    expect(row.props('columns')).toEqual(wrapper.vm.columns)
  })
})