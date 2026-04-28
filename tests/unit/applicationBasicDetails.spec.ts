import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import ApplicationBasicDetails from '../../src/components/applicationBasicDetails/ApplicationBasicDetails.vue'
import { createI18n } from 'vue-i18n'

describe('ApplicationBasicDetails.vue', () => {
  let wrapper: any

  const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: 'en',
    messages: {
      en: {
        applicationBasicDetails: {
          title: 'Basic Details',
          subTitle: 'This section contains basic information.',
          name: 'Name',
          displayName: 'Display Name',
          description: 'Description',
          applicationID: 'Application ID',
        },
      },
    },
  })

  beforeEach(() => {
    wrapper = mount(ApplicationBasicDetails, {
      props: {
        name: 'MyApp',
        displayName: 'My Application',
        description: 'This is a test app.',
        applicationId: 'app-123456',
      },
      global: {
        plugins: [i18n],
      },
    })
  })

  it('renders the component with all required items', () => {
    expect(wrapper.findComponent({ name: 'IonCard' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'IonCardHeader' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'IonCardContent' }).exists()).toBe(true)

    expect(wrapper.text()).toContain('Name')
    expect(wrapper.text()).toContain('Display Name')
    expect(wrapper.text()).toContain('Description')
    expect(wrapper.text()).toContain('Application ID')
  })

  it('displays correct props content', () => {
    expect(wrapper.text()).toContain('MyApp')
    expect(wrapper.text()).toContain('My Application')
    expect(wrapper.text()).toContain('This is a test app.')
    expect(wrapper.text()).toContain('app-123456')
  })

  it('uses default props when none are provided', () => {
    const defaultWrapper = mount(ApplicationBasicDetails, {
      global: {
        plugins: [i18n],
      },
    })

    expect(defaultWrapper.text()).toContain('[Name]')
    expect(defaultWrapper.text()).toContain('[DisplayName]')
    expect(defaultWrapper.text()).toContain('[Description]')
    expect(defaultWrapper.text()).toContain('[ApplicationID]')
  })
})
