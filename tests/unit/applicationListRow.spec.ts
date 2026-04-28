import { describe, it, expect, vi, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ApplicationListTableRow from '../../src/components/tables/ApplicationListTableRow.vue'
import { IonRow, IonCol, IonButton, IonIcon } from '@ionic/vue'
import router from '../../src/router'

// Mock the router
vi.mock('@/router', () => ({
  default: {
    push: vi.fn(),
  },
}))

describe('ApplicationListTableRow', () => {
  const mockApplication = {
    id: '123',
    name: 'Test Application',
    type: 'Web',
    status: 'Active',
  }

  const mockColumns = [
    { id: '1', field: 'name', displayName: 'Name', size: 3 },
    { id: '2', field: 'type', displayName: 'Type', size: 2 },
    { id: '3', field: 'status', displayName: 'Status', size: 2 },
  ]

  let wrapper

  beforeEach(() => {
    wrapper = mount(ApplicationListTableRow, {
      props: {
        application: mockApplication,
        columns: mockColumns,
      },
    })

    // Clear router.push mock between tests
    vi.clearAllMocks()
  })

  it('renders the component with the correct application data', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.table-body-row').exists()).toBe(true)
    expect(wrapper.find('.table-body-row').attributes('id')).toBe(
      `hover-trigger-${mockApplication.id}`
    )
  })

  it('renders a column for each column in the props', async () => {
    await flushPromises() // Ensure all async operations are resolved
    const columns = wrapper.findAll('ion-col')
    // expects wrapper.props columns to be mockColumns
    expect(wrapper.props('columns')).toEqual(mockColumns)
    expect(columns.length).toBe(mockColumns.length + 1)
  })

  it('displays the correct application data in each column', () => {
    mockColumns.forEach((column) => {
      const colElement = wrapper.find(`.column-${column.field}`)
      expect(colElement.exists()).toBe(true)
      expect(colElement.find('.col-value').text()).toBe(mockApplication[column.field])
    })
  })

  it('navigates to the application details when the row is clicked', async () => {
    await wrapper.find('.table-body-row').trigger('click')
    expect(router.push).toHaveBeenCalled();
  })

  it('navigates to the application details when the action button is clicked', async () => {
    await wrapper.find('.actions-column ion-icon[role="button"]').trigger('click')
    expect(router.push).toHaveBeenCalled()
  })

  it('prevents navigation when clicking the action button (stopPropagation)', async () => {
    // The click.stop directive should prevent event bubbling
    const rowClick = vi.fn()
    wrapper.vm.$el.addEventListener('click', rowClick)

    await wrapper.find('.actions-column ion-icon[role="button"]').trigger('click')

    expect(rowClick).not.toHaveBeenCalled()
    expect(router.push).toHaveBeenCalledTimes(1)
  })
})
