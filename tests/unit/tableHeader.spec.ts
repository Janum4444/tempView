import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import TableHeader from '../../src/components/shared/TableHeader.vue'

// Mock ionicons
vi.mock('ionicons/icons', () => ({
  swapVerticalOutline: 'mock-swap-icon',
}))

describe('TableHeader.vue', () => {
  // Sample columns for testing
  const mockColumns = [
    { id: 'name', displayName: 'Name', size: 3, sortable: true, field: 'name' },
    { id: 'email', displayName: 'Email', size: 4, sortable: true, field: 'email' },
    { id: 'role', displayName: 'Role', size: 2, sortable: false, field: 'role' },
  ]

  it('displays sort buttons only for sortable columns', () => {
    const wrapper = mount(TableHeader, {
      props: {
        columns: mockColumns,
      },
    })

    const sortButtons = wrapper.findAll('.sort-button')
    expect(sortButtons.length).toBe(2) // Only name and email are sortable
  })

  it('emits update:sort event with column id when sort button is clicked', async () => {
    const wrapper = mount(TableHeader, {
      props: {
        columns: mockColumns,
      },
    })

    // Find the first sort button (name column) and click it
    const nameColumnSortButton = wrapper.find('[data-testid="name-sort-button"]')
    await nameColumnSortButton.trigger('click')

    // Check if the event was emitted with the correct column id
    expect(wrapper.emitted('update:sort')).toBeTruthy()
    expect(wrapper.emitted('update:sort')![0]).toEqual(['name'])

    // Click on the second sort button (email column)
    const emailColumnSortButton = wrapper.find('[data-testid="email-sort-button"]')
    await emailColumnSortButton.trigger('click')

    // Check if the event was emitted again with the correct column id
    expect(wrapper.emitted('update:sort')!.length).toBe(2)
    expect(wrapper.emitted('update:sort')![1]).toEqual(['email'])
  })

  it('does not render sort buttons for columns with sortable=false', () => {
    const wrapper = mount(TableHeader, {
      props: {
        columns: mockColumns,
      },
    })

    // Role column should not have a sort button
    const roleColumnSortButton = wrapper.find('[data-testid="role-sort-button"]')
    expect(roleColumnSortButton.exists()).toBe(false)
  })

  it('adds correct data-testid to columns for testing', () => {
    const wrapper = mount(TableHeader, {
      props: {
        columns: mockColumns,
      },
    })

    mockColumns.forEach((column) => {
      const columnHeader = wrapper.find(`[data-testid="${column.id}-column-header"]`)
      expect(columnHeader.exists()).toBe(true)
    })
  })
})
