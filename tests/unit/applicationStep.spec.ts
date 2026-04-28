import { describe, test, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ApplicationStep from '@/components/shared/ApplicationStep.vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import i18n from '../../src/locale/i18n'

vi.mock('@/components/layout/header/shared/ApplicationSelectionItem.vue', () => ({
  default: {
    name: 'ApplicationSelectionItem',
    props: ['id', 'label', 'icon', 'checked'],
    emits: ['checkedChange'],
  },
}))

describe('ApplicationStep.vue', () => {
  test('renders application list correctly', () => {
    const wrapper = mount(ApplicationStep, {
      global: {
        plugins: [i18n],
      },
    })
    const appItems = wrapper.findAllComponents(ApplicationSelectionItem)
    expect(appItems.length).toBeGreaterThan(0)
  })

  test('toggles selection on application click', async () => {
    const wrapper = mount(ApplicationStep, {
      global: {
        plugins: [i18n],
      },
    })

    expect(wrapper.vm.applications[0].added).toBe(false)

    await wrapper
      .findComponent({ name: 'ApplicationSelectionItem' })
      .vm.$emit('checkedChange', 1, true)

    expect(wrapper.vm.applications[0].added).toBe(true)
  })

  test('disables/enables the Next button based on selection', async () => {
    const wrapper = mount(ApplicationStep, {
      global: {
        plugins: [i18n],
      },
    })

    const getNextBtn = () => wrapper.find('.btn-next')

    expect(getNextBtn().exists()).toBe(true)

    const item = wrapper.findComponent({ name: 'ApplicationSelectionItem' })
    await item.vm.$emit('checkedChange', 1, true)
    await wrapper.vm.$nextTick()

    expect(getNextBtn().attributes('disabled')).toBeUndefined()
  })
})
