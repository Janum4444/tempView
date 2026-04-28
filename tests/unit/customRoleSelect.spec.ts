import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import CustomRoleSelect from '../../src/components/modals/role/CustomRoleSelect.vue'
import i18n from '../../src/locale/i18n'

const mockItems = [
  { id: 1, label: 'Alpha Group', added: false },
  { id: 2, label: 'Beta Group', added: true },
  { id: 3, label: 'Gamma Group', added: false },
]

describe('CustomRoleSelect.vue', () => {
  let wrapper: any
  beforeEach(() => {
    wrapper = mount(CustomRoleSelect, {
      props: {
        items: mockItems,
        name: 'Groups',
      },
      global: {
        plugins: [i18n],
        directives: {
          clickOutside: {
            mounted(el, binding) {
              document.addEventListener('click', binding.value)
            },
            unmounted(el, binding) {
              document.removeEventListener('click', binding.value)
            },
          },
        },
      },
    })
  })
  it('renders searchbar and icon', () => {
    expect(wrapper.findComponent({ name: 'IonSearchbar' }).exists()).toBe(true)
    expect(wrapper.find('ion-icon').exists()).toBe(true)
  })
  it('opens dropdown on searchbar click', async () => {
    await wrapper.vm.openDropdown()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.isOpen).toBe(true)
    expect(document.body.querySelector('.custom-dropdown')).toBeTruthy()
  })
  it('filters results based on input', async () => {
    await wrapper.setData({ isOpen: true })
    wrapper.vm.handleInput({ target: { value: 'beta' } })
    expect(wrapper.vm.results.length).toBe(1)
    expect(wrapper.vm.results[0].label).toBe('Beta Group')
  })
  it('selects all when "All" checkbox is checked', async () => {
    await wrapper.vm.openDropdown()
    await wrapper.vm.$nextTick()
    const event = { detail: { checked: true } }
    wrapper.vm.selectAll(event)
    expect(wrapper.vm.localItems.every((p: any) => p.added)).toBe(true)
  })
  it('clears all selections on "Clear" button click', async () => {
    await wrapper.vm.openDropdown()
    await wrapper.vm.clearAll()
    expect(wrapper.vm.localItems.every((p: any) => !p.added)).toBe(true)
    expect(wrapper.vm.searchTerm).toBe('')
  })
  it('emits updated values when "Apply" is clicked', async () => {
    await wrapper.vm.openDropdown()
    await wrapper.vm.apply()
    expect(wrapper.emitted('update')).toBeTruthy()
    expect(wrapper.vm.isOpen).toBe(false)
  })
  it('closes dropdown when clicked outside', async () => {
    await wrapper.vm.openDropdown()
    const fakeEvent = {
      target: document.createElement('div'),
    }
    wrapper.vm.handleBlurClickListener(fakeEvent)
    expect(wrapper.vm.isOpen).toBe(false)
  })
})
