import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import CustomPermissionSelect from '../../src/components/modals/permission/CustomPermissionSelect.vue'
import { IonContent, IonSearchbar, IonItem, IonList, IonIcon } from '@ionic/vue'

const mockItems = [
  { id: 1, label: 'Option 1' },
  { id: 2, label: 'Option 2' },
  { id: 3, label: 'Option 3' },
]

describe('CustomPermissionSelect.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(CustomPermissionSelect, {
      props: {
        items: mockItems,
        name: 'Dropdown',
        defaultSelected: { id: 1, label: 'Option 1' },
      },
      global: {
        components: {
          IonContent,
          IonSearchbar,
          IonItem,
          IonList,
          IonIcon,
        },
        directives: {
          'click-outside': {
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
  afterEach(() => {
    wrapper.unmount()
  })
  it('renders searchbar and chevron icon', () => {
    expect(wrapper.findComponent(IonSearchbar).exists()).toBe(true)
    expect(wrapper.findComponent(IonIcon).exists()).toBe(true)
  })
  it('opens dropdown on searchbar click', async () => {
    const searchbar = wrapper.findComponent(IonSearchbar)
    await searchbar.trigger('click')
    expect(wrapper.vm.isOpen).toBe(true)
    expect(document.body.querySelector('.custom-dropdown')).toBeTruthy()
  })
  it('filters results based on input', async () => {
    await wrapper.setData({ isOpen: true })
    wrapper.vm.handleInput({ target: { value: 'option 2' } })
    expect(wrapper.vm.results.length).toBe(1)
    expect(wrapper.vm.results[0].label).toBe('Option 2')
  })
  it('emits update event when item is selected', async () => {
    await wrapper.setData({ isOpen: true })
    wrapper.vm.handleChange(mockItems[1])
    expect(wrapper.emitted('update')).toBeTruthy()
    expect(wrapper.emitted('update')[0]).toEqual([mockItems[1]])
    expect(wrapper.vm.isOpen).toBe(false)
    expect(wrapper.vm.searchTerm).toBe('')
  })
  it('emits addNewItem event when footer is clicked', async () => {
    await wrapper.setData({ isOpen: true, searchTerm: 'New Option' })
    wrapper.vm.createNewItem()
    expect(wrapper.emitted('addNewItem')).toBeTruthy()
    expect(wrapper.emitted('addNewItem')[0]).toEqual(['New Option'])
    expect(wrapper.vm.isOpen).toBe(false)
    expect(wrapper.vm.searchTerm).toBeNull()
  })
  it('resets search term and results when closing dropdown via click outside', async () => {
    await wrapper.setData({ isOpen: true, searchTerm: 'test', results: mockItems })
    const fakeEvent = {
      target: document.createElement('div'),
    }
    wrapper.vm.handleBlurClickListener(fakeEvent)
    expect(wrapper.vm.isOpen).toBe(false)
    expect(wrapper.vm.searchTerm).toBe('')
    expect(wrapper.vm.results).toEqual([])
  })
})
