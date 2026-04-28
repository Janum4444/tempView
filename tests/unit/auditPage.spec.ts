import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import AuditPage from '../../src/views/AuditPage.vue'

describe('AuditPage.vue', () => {
  it('renders correct content', () => {
    const wrapper = mount(AuditPage)
    expect(wrapper.text()).toBe('Audit page is working!')
  })

  it('has correct component name', () => {
    expect((AuditPage as any).name).toBe('AuditPage')
  })
})
