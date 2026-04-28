import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserListTableRow from '../../../src/components/tables/UserListTableRow.vue'

// Mock ionicons imports
vi.mock('ionicons/icons', () => ({
  chevronForwardOutline: 'mock-chevron-icon',
  ellipse: 'mock-ellipse-icon',
}))

// Mock console.log to test navigation
const consoleSpy = vi.spyOn(console, 'log')

describe('UserListTableRow.vue', () => {
  // Mock props
  const mockUser = {
    id: '123',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin',
    active: true,
  }

  const mockColumns = [
    { id: 'name', field: 'name', size: 3 },
    { id: 'email', field: 'email', size: 4 },
    { id: 'role', field: 'role', size: 2 },
    { id: 'active', field: 'active', size: 3 },
  ]

  let wrapper

  beforeEach(() => {
    wrapper = mount(UserListTableRow, {
      props: {
        user: mockUser,
        columns: mockColumns,
      },
    })

    // Clear the console spy before each test
    consoleSpy.mockClear()
  })

  it('renders the correct number of columns', () => {
    // Should render the user data columns plus the action button column
    const columns = wrapper.findAll('ion-col')
    expect(columns.length).toBe(mockColumns.length + 1)
  })

  it('displays user data correctly in each column', () => {
    // Get all columns except the last one (which is the action button)
    const dataColumns = wrapper.findAll('ion-col').slice(0, mockColumns.length)

    // Check name column
    expect(dataColumns[0].find('span').text()).toBe(mockUser.name)

    // Check email column
    expect(dataColumns[1].find('span').text()).toBe(mockUser.email)

    // Check role column
    expect(dataColumns[2].find('span').text()).toBe(mockUser.role)

    expect(dataColumns[3].find('span').text()).toBe(
      mockUser.active ? 'Active' : 'Inactive'
    )
  })

  it('navigates to user details when row is clicked', async () => {
    const spyNavigate = vi.spyOn(wrapper.vm, 'navigateToUser')
    await wrapper.find('ion-row').trigger('click')
    expect(spyNavigate).toHaveBeenCalledWith(mockUser.id)
  })

  it('navigates to user details when arrow button is clicked', async () => {
    const spyNavigate = vi.spyOn(wrapper.vm, 'navigateToUser')
    await wrapper.find('ion-icon[role="button"]').trigger('click')

    expect(spyNavigate).toHaveBeenCalledWith(mockUser.id)
  })

  it('sets the proper id for the row', () => {
    expect(wrapper.find('ion-row').attributes('id')).toBe('hover-trigger-123')
  })
})
