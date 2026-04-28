import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import TenantListTableRow from '../../src/components/tables/TenantListTableRow.vue'
import { TableColumn } from '../../src/common/types'

describe('TenantListTableRow.vue', () => {
  let wrapper: any

  const mockColumns: TableColumn[] = [
    { id: '1', displayName: 'Name', sortable: true, field: 'name', size: 1 },
    {
      id: '2',
      displayName: 'Display Name',
      sortable: true,
      field: 'displayName',
      size: 1,
    },
    { id: '3', displayName: 'Tenant ID', sortable: true, field: 'id', size: 2 },
    {
      id: '4',
      displayName: 'Email Sender Address',
      sortable: true,
      field: 'emailSenderAddress',
      size: 2,
    },
    { id: '5', displayName: 'Subdomain', sortable: true, field: 'subDomain', size: 2 },
    { id: '6', displayName: '', sortable: false, field: 'actions', size: 1 },
  ]

  const mockTenant = {
    id: 'tenant1',
    name: 'Tenant One',
    displayName: 'Tenant One Display',
    emailSenderAddress: 'one@email.com',
    subDomain: 'one',
  }

  beforeEach(() => {
    wrapper = mount(TenantListTableRow, {
      props: {
        tenant: mockTenant,
        columns: mockColumns,
      },
    })
  })

  it('renders the row and all columns', () => {
    expect(wrapper.exists()).toBe(true)
    const cols = wrapper.findAll('ion-col')
    expect(cols.length).toBe(mockColumns.length)
    // Check that each column displays the correct data
    expect(cols[0].text()).toContain(mockTenant.name)
    expect(cols[1].text()).toContain(mockTenant.displayName)
    expect(cols[2].text()).toContain(mockTenant.id)
    expect(cols[3].text()).toContain(mockTenant.emailSenderAddress)
    expect(cols[4].text()).toContain(mockTenant.subDomain)
  })

  it('renders the actions column with a button and icon', () => {
    const actionsCol = wrapper.findAll('ion-col').at(5)
    expect(actionsCol.classes()).toContain('actions-column')
    const button = actionsCol.find('ion-icon[role="button"]')
    expect(button.exists()).toBe(true)
  })

  it('applies correct classes to columns', () => {
    const cols = wrapper.findAll('ion-col')
    expect(cols[0].classes()).toContain('column-name')
    expect(cols[1].classes()).toContain('column-displayName')
    expect(cols[2].classes()).toContain('column-id')
    expect(cols[3].classes()).toContain('column-emailSenderAddress')
    expect(cols[4].classes()).toContain('column-subDomain')
    expect(cols[5].classes()).toContain('column-actions')
    expect(cols[5].classes()).toContain('actions-column')
  })

  it('renders data-title attribute for each column', () => {
    const cols = wrapper.findAll('ion-col')
    mockColumns.forEach((col, idx) => {
      expect(cols[idx].attributes('data-title')).toBe(col.displayName)
    })
  })

  it('renders empty string for missing tenant fields', async () => {
    const incompleteTenant = {
      id: 'tenant2',
      name: 'Tenant Two',
      // displayName, emailSenderAddress, subDomain missing
    }
    await wrapper.setProps({ tenant: incompleteTenant })
    const cols = wrapper.findAll('ion-col')
    expect(cols[1].text()).toBe('') // displayName
    expect(cols[3].text()).toBe('') // emailSenderAddress
    expect(cols[4].text()).toBe('') // subDomain
  })

  it('renders correctly with different column configurations', async () => {
    const newColumns: TableColumn[] = [
      { id: '1', displayName: 'Name', sortable: true, field: 'name', size: 1 },
      { id: '2', displayName: '', sortable: false, field: 'actions', size: 1 },
    ]
    await wrapper.setProps({ columns: newColumns })
    const cols = wrapper.findAll('ion-col')
    expect(cols.length).toBe(2)
    expect(cols[0].text()).toContain(mockTenant.name)
    expect(cols[1].find('ion-icon[role="button"]').exists()).toBe(true)
  })
})
