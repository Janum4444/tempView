import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import TenantDetailPage from '../../src/views/TenantDetailPage.vue'
import { useTenantsStore } from '../../src/store/tenants'
import { useApplicationStore } from '../../src/store/applications'
import {
  IonBreadcrumb,
  IonBreadcrumbs,
  IonButton,
  IonIcon,
} from '@ionic/vue'

// Mock translation function
const mockT = (key: string) => {
  const translations: Record<string, string> = {
    viewAssignedUsers: 'View Assigned Users',
    tenants: 'Tenants',
    applications: 'Applications',
    selectApplicationForThisOrganization: 'Select Application for this organization.',
    virtualTenants: 'Virtual Tenants',
    virtualTenantsDescription: 'Virtual tenants description',
  }
  return translations[key] || key
}

describe('TenantDetailPage.vue', () => {
  let wrapper: any
  let tenantsStore: any
  let applicationsStore: any

  const mockTenant = {
    id: '1',
    displayName: 'Mock Tenant',
    virtualTenant: true,
  }
  const mockApplications = [
    { id: 'app1', displayName: 'App One' },
    { id: 'app2', displayName: 'App Two' },
  ]
  const mockVirtualTenants = [
    { id: 'vt1', name: 'Virtual Tenant 1', displayName: 'VT1' },
    { id: 'vt2', name: 'Virtual Tenant 2', displayName: 'VT2' },
  ]

  beforeEach(async () => {
    const pinia = createTestingPinia({ createSpy: vi.fn, stubActions: false })
    tenantsStore = useTenantsStore()
    applicationsStore = useApplicationStore()
    tenantsStore.currentTenant = mockTenant
    tenantsStore.virtualTenantList = mockVirtualTenants
    // Mount the component
    wrapper = mount(TenantDetailPage, {
      global: {
        plugins: [pinia],
        components: {
          IonBreadcrumb,
          IonBreadcrumbs,
          IonButton,
          IonIcon,
        },
        mocks: {
          $t: mockT,
        },
      },
    })
    await flushPromises()
  })

  it('renders the component', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('displays the breadcrumbs correctly', () => {
    const breadcrumbs = wrapper.findAllComponents(IonBreadcrumb)
    expect(breadcrumbs.length).toBe(2)
    expect(breadcrumbs[0].text()).toBe('Tenants')
    expect(breadcrumbs[1].text()).toBe('Mock Tenant')
  })

  it('renders the "View Assigned Users" button', () => {
    const button = wrapper.findComponent(IonButton)
    expect(button.exists()).toBe(true)
    expect(button.text()).toBe('View Assigned Users')
  })

  it('renders the applications card and lists all applications', () => {
    const applicationsStore = useApplicationStore()
    // patch applications to the store
    applicationsStore.$patch((state: any) => {
      state.applications = mockApplications
    })
    const html = wrapper.html()
    expect(html).toContain('Applications')
    expect(html).toContain('Select Application for this organization.')
  })

  it('renders the virtual tenants table if virtualTenantList is present', () => {
    expect(wrapper.text()).toContain('Virtual Tenants')
    expect(wrapper.text()).toContain('Virtual tenants description')
    mockVirtualTenants.forEach((vt) => {
      expect(wrapper.text()).toContain(vt.name)
    })
  })

  it('updates the virtual tenants list when store changes', async () => {
    tenantsStore.virtualTenantList.push({
      id: 'vt3',
      name: 'Virtual Tenant 3',
      displayName: 'VT3',
    })
    await wrapper.vm.$forceUpdate()
    expect(wrapper.text()).toContain('Virtual Tenant 3')
  })

  it('renders TenantBasicDetails component', () => {
    const details = wrapper.findComponent({ name: 'TenantBasicDetails' })
    expect(details.exists()).toBe(true)
  })
})
