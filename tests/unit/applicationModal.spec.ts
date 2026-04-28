// tests/unit/applicationDetailsPage.spec.ts
import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import ApplicationModal from '../../src/components/shared/ApplicationModal.vue'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: { Applications: 'Applications' } },
})

// Mock Ionic modalController
vi.stubGlobal('modalController', {
  dismiss: vi.fn().mockResolvedValue(undefined),
  create: vi.fn(),
  present: vi.fn(),
})

let wrapper
describe('ApplicationModalPage.vue', () => {
  beforeEach(() => {
    wrapper = mount(ApplicationModal, {
      global: {
        plugins: [i18n],
      },
    })
  })
  it('renders the component', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('onChecked updates application added state', async () => {
    // Initially, first app is not added
    expect(wrapper.vm.applications[0].added).toBe(false)
    wrapper.vm.onChecked(1, true)
    expect(wrapper.vm.applications[0].added).toBe(true)
    wrapper.vm.onChecked(1, false)
    expect(wrapper.vm.applications[0].added).toBe(false)
  })

  it('isAnySelected returns true if any app is selected', () => {
    expect(wrapper.vm.isAnySelected).toBe(false)
    wrapper.vm.applications[2].added = true
    expect(wrapper.vm.isAnySelected).toBe(true)
  })
})
