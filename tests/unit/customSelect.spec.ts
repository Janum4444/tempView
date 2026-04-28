import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import CustomSelect from '../../src/components/shared/CustomSelect.vue'
import { key } from 'ionicons/icons'

// Mock i18n
vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key) => key,
  }),
}))

// Mock Ionic components
vi.mock('@ionic/vue', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    IonSelect: {
      template: '<div class="ion-select"><slot></slot></div>',
    },
    IonSelectOption: {
      template: '<div class="ion-select-option"><slot></slot></div>',
    },
    IonSpinner: {
      template: '<div class="ion-spinner"></div>',
    },
  }
})

vi.mock('ionicons/icons', () => ({
  chevronUpOutline: 'chevron-up',
  chevronDownOutline: 'chevron-down',
  closeOutline: 'close-outline',
}))

describe('CustomSelect.vue', () => {
  const mockItems = [
    { id: 1, name: 'Item 1', value: 'value1' },
    { id: 2, name: 'Item 2', value: 'value2' },
    { id: 3, name: 'Item 3', value: 'value3' },
  ]

  let wrapper

  beforeEach(() => {
    wrapper = mount(CustomSelect, {
      props: {
        selectArray: mockItems,
        keyField: 'id',
        valueField: 'value',
        display: 'name',
      },
      global: {
        mocks: {
          $t: (key) => key,
        },
        directives: {
          'click-outside': () => {},
        },
      },
    })
  })

  it('should toggle selector correctly on icon click', async () => {
    wrapper.vm.selectedValue = { name: 'Some value' }
    wrapper.vm.showList = false
    await wrapper.find('ion-icon').trigger('click')
    expect(wrapper.vm.selectedValue).toBe(null)
    expect(wrapper.vm.showList).toBe(false)
    await wrapper.find('ion-icon').trigger('click')
    expect(wrapper.vm.showList).toBe(true)
  })

  it('should toggle dropdown when clicking on the icon', async () => {
    expect(wrapper.vm.showList).toBe(false)

    await wrapper.find('ion-icon').trigger('click')
    expect(wrapper.vm.showList).toBe(true)

    await wrapper.find('ion-icon').trigger('click')
    expect(wrapper.vm.showList).toBe(false)
  })

  it('should show dropdown when input is focused', async () => {
    expect(wrapper.vm.showList).toBe(false)

    await wrapper.find('input').trigger('focus')
    expect(wrapper.vm.showList).toBe(true)
  })

  it('should filter items based on search term', async () => {
    await wrapper.find('input').setValue('Item 1')
    await flushPromises()

    expect(wrapper.vm.visibleList.length).toBe(1)
    expect(wrapper.vm.visibleList[0].name).toBe('Item 1')
  })

  it('should emit selectValue event when item is selected', async () => {
    await wrapper.find('input').trigger('focus')
    await flushPromises()

    await wrapper.vm.selectItem(mockItems[0])

    expect(wrapper.emitted().selectValue[0]).toEqual([mockItems[0]])
    expect(wrapper.vm.showList).toBe(false)
  })

  it('should close dropdown when Escape key is pressed', async () => {
    await wrapper.find('input').trigger('focus')
    expect(wrapper.vm.showList).toBe(true)

    await wrapper.find('.custom_select').trigger('keydown', {
      key: 'Escape',
    })

    expect(wrapper.vm.showList).toBe(false)
  })

  it('should reset selection when resetKey changes', async () => {
    await wrapper.setData({ selectedValue: mockItems[0], searchTerm: 'test' })

    await wrapper.setProps({ resetKey: 'newKey' })
    await flushPromises()

    expect(wrapper.vm.selectedValue).toBe(null)
    expect(wrapper.vm.searchTerm).toBe('')
  })

  it('should apply readonly class when readonly prop is true', async () => {
    await wrapper.setProps({ readonly: true })
    expect(wrapper.find('.readonly').exists()).toBe(true)
  })

  it('should apply full-width class when fullWidth prop is true', async () => {
    await wrapper.setProps({ fullWidth: true })
    expect(wrapper.find('.full-width').exists()).toBe(true)
  })
  it('should show placholderValue when placeholderValue prop is set', async () => {
    const placeholderValue = 'Select an item'
    await wrapper.setProps({ placeholderValue })
    expect(wrapper.find('input').attributes('placeholder')).toBe(placeholderValue)
  })
  it('should not execute function if readonly prop is true', async () => {
    await wrapper.setProps({ readonly: true })
    const selectItemSpy = vi.spyOn(wrapper.vm, 'selectItem')
    await wrapper.find('input').trigger('focus')
    await wrapper.find('ion-icon').trigger('click')
    await wrapper.find('li').trigger('click')
    expect(selectItemSpy).not.toHaveBeenCalled()
  })
  it('should emit selectValue on handleChange', async () => {
    const mockEvent = new Event('change')
    mockEvent['detail'] = { value: mockItems[0] }
    wrapper.vm.handleChange(mockEvent)
    expect(wrapper.emitted().selectValue[0]).toEqual([mockItems[0]])
  })
  it('should hide list and reset searchTerm when clicking outside', async () => {
    await wrapper.setData({ showList: true, searchTerm: 'test' })
    await wrapper.vm.handleBlurClickListener()
    expect(wrapper.vm.showList).toBe(false)
    expect(wrapper.vm.searchTerm).toBe('')
  })
})
