import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import JitListTableRow from '../../src/components/tables/JitListTableRow.vue'
import { modalController } from '@ionic/vue'

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    modalController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        onDidDismiss: vi.fn().mockResolvedValue({ data: null }),
      }),
      dismiss: vi.fn(),
    },
  }
})

describe('JitListTableRow.vue', () => {
  let wrapper: any

  const mockMigration = {
    id: '2123',
    name: 'Evo Test',
    asureIdentityEnabled: true,
    externalClientApplicationId: '1',
    externalClientApplicationName: 'app1',
    jitEnabled: false,
    jitStartDate: '2023-09-15T15:18:52.935Z',
    jitTerminationDate: '2025-09-27T15:18:52.935Z',
    originUri: 'https://example.com',
    tenantCompanyId: '12',
  }

  const mockColumns = [
    { id: '1', field: 'asureIdentityEnabled', displayName: '', size: 1 },
    {
      id: '2',
      field: 'externalClientApplicationName',
      displayName: 'Application',
      size: 3,
    },
    { id: '3', field: 'jitStartDate', displayName: 'Start Date', size: 2 },
    {
      id: '4',
      field: 'jitTerminationDate',
      displayName: 'End Date',
      size: 2,
    },
  ]

  beforeEach(() => {
    wrapper = mount(JitListTableRow, {
      props: {
        migration: mockMigration,
        columns: mockColumns,
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('renders the correct data for each column', () => {
    const columns = wrapper.findAll('.col-value')
    expect(columns.length).toBe(mockColumns.length) // Exclude the checkbox column

    expect(columns[1].text()).toBe('app1') // Formatted Start Date
    expect(columns[2].text()).toBe('09/15/2023') // Formatted End Date
  })

  it('formats dates correctly', () => {
    const dateColumns = wrapper.findAll('.date-column')
    expect(dateColumns.length).toBe(2) // Start Date and End Date

    // Check formatted dates
    expect(dateColumns[0].text()).toBe('09/15/2023') // Start Date
    expect(dateColumns[1].text()).toBe('09/27/2025') // End Date
  })
  it('prevents navigation when clicking the action button (stopPropagation)', async () => {
    // The click.stop directive should prevent event bubbling
    const rowClick = vi.fn()
    wrapper.vm.$el.addEventListener('click', rowClick)
    await wrapper.find('.actions-column ion-button').trigger('click')
    expect(rowClick).not.toHaveBeenCalled()
  })
  it('calls openMigrationModal when action button is clicked', async () => {
    const actionButton = wrapper.find('.actions-column ion-button')
    await actionButton.trigger('click')
    expect(modalController.create).toHaveBeenCalledWith(
      expect.objectContaining({
        component: expect.anything(),
        componentProps: expect.objectContaining({
          mode: 'modify',
          migration: mockMigration,
        }),
      })
    )
  })
})
