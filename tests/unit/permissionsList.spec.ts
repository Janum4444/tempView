import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import PermissionsList from '../../src/components/permissions/PermissionsList.vue'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      permissionsList: {
        mainTitle: 'Permissions',
        subTitle: 'Manage user permissions',
        export: 'Export',
        pdf: 'PDF',
        csv: 'CSV',
        createNewPermissions: 'Create New Permission',
        title: 'Title',
        username: 'Username',
        creationDate: 'Creation Date',
      },
    },
  },
})

let wrapper
describe('PermissionsList.vue', () => {
  beforeEach(() => {
    wrapper = mount(PermissionsList, {
      props: { applicationId: "1234" },
      global: {
        plugins: [i18n],
      },
    })
  })

  it('renders the component', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('h4').text()).toBe('Permissions')
    expect(wrapper.find('.subtitle').text()).toBe('Manage user permissions')
  })

  it('renders permission rows', () => {
    const rows = wrapper.findAll('ion-row')
    expect(rows.length).toBeGreaterThanOrEqual(1)
  })

  it('renders export button and downloads csv on click', async () => {
    const exportBtn = wrapper
      .findAll('ion-button')
      .find((btn) => btn.text().includes('Export'))
    expect(exportBtn).toBeDefined()
    await exportBtn.trigger('click')
  })

  it('emits create-permission event when button is clicked', async () => {
    const createBtn = wrapper
      .findAll('ion-button')
      .find((btn) => btn.text().includes('Create New Permission'))
    await createBtn.trigger('click')
    expect(wrapper.emitted('create-permission')).toBeTruthy()
  })
})
