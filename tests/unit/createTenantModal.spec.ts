import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import CreateTenantModal from '../../src/components/modals/tenant/CreateTenantModal.vue'
import { createTestingPinia } from '@pinia/testing'
import { createI18n } from 'vue-i18n'
import { useApplicationStore } from '../../src/store/applications'

export const i18n = createI18n({
  legacy: false,
  locale: 'en',
  globalInjection: true,
  messages: {
    en: {
      formIncomplete: 'Please complete all required fields correctly',
      selectOneApplication: 'Please select at least one application',
    },
  },
})
describe('CreateTenant.vue', () => {
  let wrapper: VueWrapper<any>
  let applicationStore: any

  beforeEach(() => {
    wrapper = mount(CreateTenantModal, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: false,
          }),
          i18n,
        ],
      },
    })

    applicationStore = useApplicationStore()
    applicationStore.applications = [
      {
        id: 1,
        displayName: 'App One',
        label: 'App One',
        added: true,
        enabled: true,
      },
      {
        id: 2,
        displayName: 'App Two',
        label: 'App Two',
        added: false,
        enabled: true,
      },
    ]
  })

  it('advances from Step 1 to Step 2 on handleNext when form is valid', async () => {
    wrapper.vm.tenantForm = {
      validateAllFields: vi.fn().mockReturnValue(true),
    }
    wrapper.vm.currentStep = 1
    await wrapper.vm.handleNext()
    expect(wrapper.vm.currentStep).toBe(2)
  })
  

  it('advances from Step 2 to Step 3 on handleNext', async () => {
    wrapper.vm.currentStep = 2
    wrapper.vm.applications = [{ id: 1, label: 'App 1', added: true }]

    await wrapper.vm.handleNext()
    expect(wrapper.vm.currentStep).toBe(3)
  })

  it('returns only selected applications', async () => {
    wrapper.vm.applications = [
      {
        id: 1,
        label: 'App 1',
        displayName: 'App 1',
        added: true,
        enabled: true,
      },
      {
        id: 2,
        label: 'App 2',
        displayName: 'App 2',
        added: false,
        enabled: true,
      },
    ]

    await wrapper.vm.$nextTick()

    const selected = wrapper.vm.getSelectedApplications()

    // Should return only the one with added: true
    expect(selected.length).toBe(1)
    expect(selected[0].id).toBe(1)
    expect(selected.every((app) => app.added)).toBe(true)
  })

  it('goes back one step when onBack is called', async () => {
    wrapper.vm.currentStep = 2
    await wrapper.vm.onBack()
    expect(wrapper.vm.currentStep).toBe(1)
  })

  it('does not go below step 1 when onBack is called at step 1', async () => {
    wrapper.vm.currentStep = 1
    await wrapper.vm.onBack()
    expect(wrapper.vm.currentStep).toBe(1)
  })
  it('toggles the selected state of an application using onChecked', async () => {
    wrapper.vm.applications = [{ id: 1, name: 'App1', added: false }]
    await wrapper.vm.onChecked(1, true)
    expect(wrapper.vm.applications[0].added).toBe(true)

    await wrapper.vm.onChecked(1, false)
    expect(wrapper.vm.applications[0].added).toBe(false)
  })

  it('shows error if no applications selected in step 2', async () => {
    wrapper.vm.currentStep = 2
    applicationStore.applications = []
    await wrapper.vm.$nextTick()
    await wrapper.vm.handleNext()

    expect(wrapper.vm.errorToast.message).toBe('Please select at least one application')
    expect(wrapper.vm.errorToast.isOpen).toBe(true)
  })
})
