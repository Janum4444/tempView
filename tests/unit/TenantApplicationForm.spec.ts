import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, shallowMount, VueWrapper } from '@vue/test-utils'
import TenantApplicationForm from '../../src/components/tenant/TenantApplicationForm.vue'
import { createI18n } from 'vue-i18n'

const messages = {
  en: {
    selectApplications: 'Select Applications',
    searchApplicationsPlaceholder: 'Search applications...',
  },
}
const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages,
})

describe('TenantApplicationForm.vue', () => {
  let wrapper: VueWrapper<any>
  const mockOnChecked = vi.fn()

  const applications = [
    {
      id: 1,
      displayName: 'Email App',
      icon: 'mail',
      added: true,
    },
    {
      id: 2,
      displayName: 'Calendar App',
      icon: 'calendar',
      added: false,
    },
  ]
  const onCheckedMock = vi.fn()
  beforeEach(() => {
    wrapper = mount(TenantApplicationForm, {
      props: {
        applications,
        onChecked: onCheckedMock,
      },
      global: {
        plugins: [i18n],
        stubs: {
          IonGrid: true,
          IonRow: true,
          IonCol: true,
          IonIcon: true,
          ApplicationSelectionItem: {
            template:
              '<div class="app-box" @click="$emit(\'checkedChange\', 1, true)">MockApp</div>',
          },
        },
      },
    })
    mockOnChecked.mockClear()
  })

  it('displays the correct placeholder in the search input', () => {
    const input = wrapper.get('input')
    expect(input.attributes('placeholder')).toBe('Search applications...')
  })

  it('correctly detects selected applications', () => {
    const vm = wrapper.vm as any
    expect(vm.isSelected(1)).toBe(true)
    expect(vm.isSelected(2)).toBe(false)
  })
})
