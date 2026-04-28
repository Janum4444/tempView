import { mount } from '@vue/test-utils'
import AccountSecurityPage from '../../src/views/AccountSecurityPage.vue'
import { describe, it, expect } from 'vitest'

describe('AccountSecurityPage.vue', () => {
  it('renders breadcrumb correctly', () => {
    const wrapper = mount(AccountSecurityPage)
    expect(wrapper.text()).toContain('Security')
  })
  it('renders all three policy cards', () => {
    const wrapper = mount(AccountSecurityPage)
    expect(wrapper.text()).toContain('Default Policy')
    expect(wrapper.text()).toContain('Default MFA Policy')
    expect(wrapper.text()).toContain('MFA Policies')
  })
})
