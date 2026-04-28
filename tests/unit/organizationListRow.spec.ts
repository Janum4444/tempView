import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import OrganizationListTableRow from '../../src/components/tables/OrganizationListTableRow.vue'

// Mock the router
vi.mock('@/router', () => ({
  default: {
    push: vi.fn(),
  },
}))

describe('OrganizationListTableRow', () => {
  const mockOrganization = {
    id: '123',
    name: 'Test organization',
    displayName: 'Test org',
    classification: 'tenant',
    metadata: [
      { key: 'Key1', value: 'Value1' },
      { key: 'Key2', value: 'Value2' },
    ],
  }

  const mockColumns = [
    { id: '1', field: 'name', displayName: 'Name', size: 2 },
    { id: '2', field: 'displayName', displayName: 'Display Name', size: 2 },
    { id: '3', field: 'metadata', displayName: 'Metadata', size: 2 },
    { id: '4', field: 'classification', displayName: 'Classification', size: 2 },
  ]

  let wrapper

  beforeEach(() => {
    wrapper = mount(OrganizationListTableRow, {
      props: {
        organization: mockOrganization,
        columns: mockColumns,
      },
    })

    // Clear router.push mock between tests
    vi.clearAllMocks()
  })

  it('renders the component with the correct organization data', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.table-body-row').exists()).toBe(true)
    expect(wrapper.find('.table-body-row').attributes('id')).toBe(
      `hover-trigger-${mockOrganization.id}`
    )
  })

  it('renders a column for each column in the props', async () => {
    await flushPromises() // Ensure all async operations are resolved
    const columns = wrapper.findAll('ion-col')
    expect(wrapper.props('columns')).toEqual(mockColumns)
    expect(columns.length).toBe(mockColumns.length + 1) // +1 for the actions column
  })

  it('displays the correct organization data in each column', () => {
    mockColumns.forEach((column) => {
      const colElement = wrapper.find(`.column-${column.field}`)
      expect(colElement.exists()).toBe(true)

      if (column.field === 'metadata') {
        const expectedMetadata = mockOrganization.metadata
          .map((item) => `${item.key}: ${item.value}`)
          .join(', ')
        expect(colElement.find('.col-value').text()).toBe(expectedMetadata)
      } else if (column.field === 'classification') {
        expect(colElement.find('.col-value').text()).toBe('Domain') // 'tenant' is replaced with 'Domain'
      } else {
        expect(colElement.find('.col-value').text()).toBe(mockOrganization[column.field])
      }
    })
  })

  it('displays "-" for empty metadata', async () => {
    await wrapper.setProps({
      organization: { ...mockOrganization, metadata: [] },
    })
    const metadataColumn = wrapper.find('.column-metadata')
    expect(metadataColumn.find('.col-value').text()).toBe('-')
  })

  it('displays "-" for empty classification', async () => {
    await wrapper.setProps({
      organization: { ...mockOrganization, classification: '' },
    })
    const classificationColumn = wrapper.find('.column-classification')
    expect(classificationColumn.find('.col-value').text()).toBe('-')
  })

  it('navigates to organization details when row is clicked', async () => {
    const spyNavigate = vi.spyOn(wrapper.vm, 'navigateToOrganization')
    await wrapper.find('ion-row').trigger('click')
    expect(spyNavigate).toHaveBeenCalledWith(mockOrganization.id)
  })

  it('navigates to organization details when arrow button is clicked', async () => {
    const spyNavigate = vi.spyOn(wrapper.vm, 'navigateToOrganization')
    await wrapper.find('ion-icon[role="button"]').trigger('click')
    expect(spyNavigate).toHaveBeenCalledWith(mockOrganization.id)
  })

  it('sets the proper id for the row', () => {
    expect(wrapper.find('ion-row').attributes('id')).toBe('hover-trigger-123')
  })
})
