import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import VirtualTenantListTableRow from '../../src/components/tables/VirtualTenantListTableRow.vue'
import { TableColumn } from '../../src/common/types'

// Mock columns and organization row
const mockColumns: TableColumn[] = [
  { id: '1', displayName: 'Virtual Tenant', sortable: true, field: 'name', size: 3.5 },
  { id: '2', displayName: 'Tenant GUID', sortable: true, field: 'id', size: 4 },
  { id: '3', displayName: '', sortable: false, field: 'actions', size: 0.5 },
]

const mockOrganization = {
  id: 'org1',
  name: 'Virtual Tenant 1',
  displayName: 'VT1',
  children: [],
}

describe('VirtualTenantListTableRow.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(VirtualTenantListTableRow, {
      props: {
        organization: mockOrganization,
        columns: mockColumns,
      },
    })
  })

  it('renders the row and all columns', () => {
    expect(wrapper.exists()).toBe(true)
    const cols = wrapper.findAll('ion-col')
    expect(cols.length).toBe(mockColumns.length)
    expect(cols[0].text()).toContain(mockOrganization.name)
    expect(cols[1].text()).toContain(mockOrganization.id)
  })

  it('renders the actions column with a button and icon', () => {
    const actionsCol = wrapper.findAll('ion-col').at(2)
    expect(actionsCol.classes()).toContain('actions-column')
    const button = actionsCol.find('ion-button')
    expect(button.exists()).toBe(true)
    const icon = button.find('ion-icon')
    expect(icon.exists()).toBe(true)
  })

  it('applies correct classes to columns', () => {
    const cols = wrapper.findAll('ion-col')
    expect(cols[0].classes()).toContain('column-name')
    expect(cols[1].classes()).toContain('column-id')
    expect(cols[2].classes()).toContain('column-actions')
    expect(cols[2].classes()).toContain('actions-column')
  })

  it('renders data-title attribute for each column', () => {
    const cols = wrapper.findAll('ion-col')
    mockColumns.forEach((col, idx) => {
      expect(cols[idx].attributes('data-title')).toBe(col.displayName)
    })
  })

  it('renders empty string for missing organization fields', async () => {
    const incompleteOrg = {
      id: 'org2',
      // name, displayName missing
      children: [],
    }
    await wrapper.setProps({ organization: incompleteOrg })
    const cols = wrapper.findAll('ion-col')
    expect(cols[0].text()).toBe('') // name
    expect(cols[1].text()).toBe('org2') // id (should show the actual id)
  })

  it('renders correctly with different column configurations', async () => {
    const newColumns: TableColumn[] = [
      {
        id: '1',
        displayName: 'Virtual Tenant',
        sortable: true,
        field: 'name',
        size: 3.5,
      },
      { id: '2', displayName: '', sortable: false, field: 'actions', size: 0.5 },
    ]
    await wrapper.setProps({ columns: newColumns })
    const cols = wrapper.findAll('ion-col')
    expect(cols.length).toBe(2)
    expect(cols[0].text()).toContain(mockOrganization.name)
    expect(cols[1].find('ion-button').exists()).toBe(true)
  })

  it('enables delete button when organization has no children', () => {
    const actionsCol = wrapper.findAll('ion-col').at(2)
    const button = actionsCol.find('ion-button')
    expect(button.element.disabled).toBe(false)
  })

  it('disables delete button when organization has children', async () => {
    const orgWithChildren = {
      ...mockOrganization,
      children: [
        {
          id: 'child1',
          name: 'Child Org 1',
          displayName: 'Child 1',
          classification: 'company',
        },
      ],
    }
    await wrapper.setProps({ organization: orgWithChildren })
    const actionsCol = wrapper.findAll('ion-col').at(2)
    const button = actionsCol.find('ion-button')
    expect(button.element.disabled).toBe(true)
  })
})
