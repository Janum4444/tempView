import { mount } from '@vue/test-utils'
import { describe, expect, test, vi } from 'vitest'
import AccountsMergeModel from '../../src/components/shared/AccountsMergeModal.vue'

describe('AccountMergeModel', () => {
  test('handles click for ', async () => {
    window.innerWidth = 760
    const wrapper = mount(AccountsMergeModel)
    expect(wrapper.find('.full-width-btn').exists()).toBe(true)
    expect(wrapper.find('.select-mb-div').exists()).toBe(true)
    await wrapper.find('.select-mb-div').trigger('click')
    expect(wrapper.vm.showOptionsMenu).toBe(true)

    wrapper.vm.setDataDropDown = vi.fn();
    const element = wrapper.find('.list-dropdown-ul li');
    element.trigger('click');
    expect(wrapper.vm.setDataDropDown).toHaveBeenCalled();
  })
  test('renders initial state correctly', () => {
    const wrapper = mount(AccountsMergeModel)
    expect(wrapper.find('ion-title').text()).toBe('mergeUserAccount')
    expect(wrapper.findAll('ion-row').length).toBe(2)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.vm.allRecords.length).toBe(1)
    expect(wrapper.find('ion-icon').exists()).toBe(true)
  })
  test('handles mobile view correctly', async () => {
    window.innerWidth = 760
    const wrapper = mount(AccountsMergeModel)
    expect(wrapper.find('.full-width-btn').exists()).toBe(true)
    expect(wrapper.find('.select-mb-div').exists()).toBe(true)
    await wrapper.find('.select-mb-div').trigger('click')
    expect(wrapper.vm.showOptionsMenu).toBe(true)
  })
  test('validates form and shows errors', async () => {
    const wrapper = mount(AccountsMergeModel)
    await wrapper.find('.btn-primary').trigger('click')
    expect(wrapper.findAll('.error').length).toBeGreaterThan(0)
    expect(wrapper.vm.saveError).toBe(true)
    wrapper.vm.allRecords[0] = {
      application: 'apple',
      domains: 'banana',
      username: 'testuser',
      password: 'testpass',
    }
    await wrapper.vm.$nextTick()
    await wrapper.find('.btn-primary').trigger('click')
    expect(wrapper.findAll('.error').length).toBe(0)
    expect(wrapper.vm.saveError).toBe(false)
    expect(wrapper.vm.allRecords.length).toBe(2)
  })
})
