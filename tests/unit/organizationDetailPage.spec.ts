import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import OrganizationDetailPage from '../../src/views/OrganizationDetailPage.vue'
import { useOrganizationsStore } from '../../src/store/organizations'
import { useAuthStore } from '../../src/store/auth'
import { IonBreadcrumb, IonBreadcrumbs, IonButton } from '@ionic/vue'
import ApplicationSelectionItem from '../../src/components/shared/ApplicationSelectionItem.vue'
import { createRouter, createWebHistory } from 'vue-router'

describe('OrganizationDetailPage.vue', () => {
  let wrapper: any
  let organizationStore: any
  let authStore: any

  const mockOrganization = {
    id: '1',
    displayName: 'Mock Organization',
    available: [{ id: 'app1', displayName: 'App 1' }],
    enabled: [{ id: 'app2', displayName: 'App 2' }],
    inheritedDisabled: [{ id: 'app3', displayName: 'App 3' }],
  }

  const mockT = (key: string) => {
    const translations: Record<string, string> = {
      viewAssignedUsers: 'View Assigned Users',
      organization: 'Organization',
      applications: 'Applications',
      selectApplicationForThisOrganization: 'Select Application for this organization',
    }
    return translations[key] || key
  }

  beforeEach(async () => {
    // Set up Pinia testing environment
    const pinia = createTestingPinia({ createSpy: vi.fn })
    organizationStore = useOrganizationsStore()
    authStore = useAuthStore()

    // Mock store data
    organizationStore.currentOrganization = mockOrganization
    authStore.getUserContextRoles = ['role1', 'role2']

    // Mock router
    const router = createRouter({
      history: createWebHistory(),
      routes: [
        {
          path: '/organization/:id',
          name: 'OrganizationDetailPage',
          component: OrganizationDetailPage,
        },
      ],
    })

    // Mount the component
    wrapper = mount(OrganizationDetailPage, {
      global: {
        plugins: [pinia, router],
        components: {
          IonBreadcrumb,
          IonBreadcrumbs,
          IonButton,
          ApplicationSelectionItem,
        },
        mocks: {
          $t: mockT, // Mock the $t function
          $route: { params: { id: '1' } }, // Add the `id` parameter
        },
      },
    })
    await flushPromises()
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('displays the breadcrumb correctly', () => {
    const breadcrumbs = wrapper.findAllComponents(IonBreadcrumb)
    expect(breadcrumbs.length).toBe(2) // Ensure there are two breadcrumbs
    expect(breadcrumbs[0].text()).toBe('Organization')
    expect(breadcrumbs[1].text()).toBe(mockOrganization.displayName)
  })

  it('renders the "View Assigned Users" button', () => {
    const button = wrapper.findComponent(IonButton)
    expect(button.exists()).toBe(true)
    expect(button.text()).toBe('View Assigned Users')
  })

  it('renders the application list correctly', () => {
    const apps = wrapper.findAllComponents(ApplicationSelectionItem)
    expect(apps.length).toBe(2) // 1 available, 1 enabled
    expect(apps[0].props('label')).toBe('App 1')
    expect(apps[1].props('label')).toBe('App 2')
  })

  it('correctly determines if an application is checked', () => {
    const isChecked = wrapper.vm.isChecked('app2')
    const isUnchecked = wrapper.vm.isChecked('app1')
    expect(isChecked).toBe(true) // App 1 is not in disabled or inheritedDisabled
    expect(isUnchecked).toBe(false) // App 2 is in disabled
  })

  it('correctly determines if an application is disabled', async () => {
    organizationStore.organizationHasUserForApp = vi.fn().mockResolvedValue(true)
    await flushPromises()
    const isDisabled = wrapper.vm.isDisabled('app1')
    expect(isDisabled).toBe(false) // App 1 is not in disabledIds
  })

  it('calls processChange when an application is checked', async () => {
    const processChangeSpy = vi.spyOn(wrapper.vm, 'processChange')
    const appItem = wrapper.findAllComponents(ApplicationSelectionItem)[0]
    await appItem.vm.$emit('checkedChange', 'app1', true)

    expect(processChangeSpy).toHaveBeenCalledWith('app1', true)
  })

  it('calls processChange when an application is unchecked', async () => {
    const processChangeSpy = vi.spyOn(wrapper.vm, 'processChange')
    const appItem = wrapper.findAllComponents(ApplicationSelectionItem)[0]
    await appItem.vm.$emit('checkedChange', 'app1', false)

    expect(processChangeSpy).toHaveBeenCalledWith('app1', false)
  })
})
