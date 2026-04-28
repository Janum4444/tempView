import { mount } from '@vue/test-utils'
import TenantLogo from '../../src/components/shared/TenantLogo.vue'
import { cloudUploadOutline } from 'ionicons/icons'
import { describe, test, expect } from 'vitest'

describe('TenantLogo.vue', () => {
  const mockT = (key: string) => key

  const globalConfig = {
    global: {
      mocks: {
        $t: mockT,
      },
    },
  }

  test('renders upload text and note', () => {
    const wrapper = mount(TenantLogo, globalConfig)

    expect(wrapper.text()).toContain('uploadLogo')
    expect(wrapper.text()).toContain('uploadFormatNote')
  })

  test('renders the upload icon', () => {
    const wrapper = mount(TenantLogo, globalConfig)

    const icon = wrapper.find('ion-icon')
    expect(icon.exists()).toBe(true)
    expect(icon.attributes('icon')).toBe(cloudUploadOutline)
  })

  test('has correct container styling', () => {
    const wrapper = mount(TenantLogo, globalConfig)

    const container = wrapper.find('.logo-container')
    expect(container.exists()).toBe(true)
    expect(container.classes()).toContain('logo-container')
  })
})
