import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import ApplicationDetailPage from '../../src/views/ApplicationDetailPage.vue'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: { Applications: 'Applications' } },
})

let wrapper
describe('ApplicationDetailPage.vue', () => {
  beforeEach(() => {
    wrapper = mount(ApplicationDetailPage, {
      global: {
        plugins: [i18n],
      },
    })
  })
  it('renders the component', () => {
    expect(wrapper.exists()).toBe(true)
  })
})
