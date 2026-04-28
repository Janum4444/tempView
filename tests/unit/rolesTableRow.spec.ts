import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import RolesListTableRow from '../../src/components/tables/RolesListTableRow.vue'
import { createTestingPinia } from '@pinia/testing'
import { useRolesStore } from '../../src/store/roles'
import { TableColumn } from '../../src/common/types'

// Mock the Ionic components
vi.mock('@ionic/vue', () => ({
  IonRow: {
    template: '<div class="ion-row"><slot></slot></div>',
    props: ['class', 'key', 'id'],
  },
  IonCol: {
    template: '<div class="ion-col"><slot></slot></div>',
  },
}))

describe('RolesListTableRow.vue', () => {
  let wrapper
  let rolesStore

  const mockColumns: TableColumn[] = [
    { id: '1', displayName: '', sortable: false, field: 'toggle', size: 1 },
    { id: '2', displayName: 'Role Name', sortable: false, field: 'roleName', size: 2 },
    { id: '3', displayName: 'Description', sortable: false, field: 'description', size: 3 },
    { id: '4', displayName: 'Organization', sortable: false, field: 'organization', size: 2 },
  ]

  const mockRole = {
    id: '123',
    roleName: 'Admin',
    description: 'Administrator role',
    organization: 'Company XYZ',
    selected: false,
  }

  beforeEach(() => {
    // Create a fresh Pinia instance for each test
    const pinia = createTestingPinia({
      createSpy: vi.fn,
      stubActions: false,
    })

    rolesStore = useRolesStore(pinia)
    rolesStore.roleChange = vi.fn()

    wrapper = mount(RolesListTableRow, {
      props: {
        role: mockRole,
        columns: mockColumns,
      },
      global: {
        plugins: [pinia],
      },
    })
  })

  it('renders the component with role data', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.ion-row').exists()).toBe(true)

    // Check that role data is displayed
    expect(wrapper.text()).toContain(mockRole.roleName)
    expect(wrapper.text()).toContain(mockRole.description)
    expect(wrapper.text()).toContain(mockRole.organization)
  })

  it('renders the toggle buttons correctly', () => {
    const toggleContainer = wrapper.find('.toggle-container')
    expect(toggleContainer.exists()).toBe(true)

    const toggleButtons = wrapper.findAll('.toggle-btn')
    expect(toggleButtons.length).toBe(2)
    expect(toggleButtons[0].text()).toBe('NO')
    expect(toggleButtons[1].text()).toBe('YES')
  })

  it('applies correct classes to toggle buttons based on role selection', async () => {
    // Initially, role is not selected
    const toggleButtons = wrapper.findAll('.toggle-btn')
    expect(toggleButtons[0].classes()).toContain('no') // NO button is active
    expect(toggleButtons[1].classes()).toContain('inactive') // YES button is inactive
  })
  it('applies correct classes to toggle buttons when role is selected', async () => {
    // Set role to selected
    await wrapper.setProps({
      role: { ...mockRole, selected: true },
    })
    const toggleButtons = wrapper.findAll('.toggle-btn')
    expect(toggleButtons[0].classes()).toContain('inactive') // NO button is inactive
    expect(toggleButtons[1].classes()).toContain('yes') // YES button is active
  })

  it('calls roleChange when NO button is clicked', async () => {
    const noButton = wrapper.findAll('.toggle-btn')[0]
    await noButton.trigger('click')

    expect(rolesStore.roleChange).toHaveBeenCalledWith(mockRole, false)
  })

  it('calls roleChange when YES button is clicked', async () => {
    const yesButton = wrapper.findAll('.toggle-btn')[1]
    await yesButton.trigger('click')

    expect(rolesStore.roleChange).toHaveBeenCalledWith(mockRole, true)
  })

  it('renders all columns in the correct order', () => {
    const columns = wrapper.findAll('.ion-col')
    expect(columns.length).toBe(mockColumns.length)

    // First column should be the toggle
    expect(columns[0].find('.toggle-container').exists()).toBe(true)

    // Second column should have the role name
    expect(columns[1].text()).toBe(mockRole.roleName)

    // Third column should have the description
    expect(columns[2].text()).toBe(mockRole.description)

    // Fourth column should have the organization
    expect(columns[3].text()).toBe(mockRole.organization)
  })

  it('shows hovering state when mouseover', async () => {
    const hoverTarget = wrapper.find('.hover-target')
    expect(hoverTarget.exists()).toBe(true)

    // Initial state
    expect(wrapper.vm.hovering).toBe(false)

    // Trigger mouseover
    await hoverTarget.trigger('mouseover')
    expect(wrapper.vm.hovering).toBe(true)

    // Trigger mouseleave
    await hoverTarget.trigger('mouseleave')
    expect(wrapper.vm.hovering).toBe(false)
  })

  it('correctly renders with different column configurations', async () => {
    // Change the columns prop to a different configuration
    const newColumns = [
      { id: '1', displayName: '', sortable: false, field: 'toggle', size: 1 },
      { id: '2', displayName: 'Role', sortable: false, field: 'roleName', size: 2 },
    ]

    await wrapper.setProps({
      columns: newColumns,
    })

    const columns = wrapper.findAll('.ion-col')
    expect(columns.length).toBe(2) // Only two columns now

    // First column should be the toggle
    expect(columns[0].find('.toggle-container').exists()).toBe(true)

    // Second column should have the role name
    expect(columns[1].text()).toBe(mockRole.roleName)
  })

  it('handles a role with missing properties gracefully', async () => {
    const incompleteRole = {
      id: '456',
      roleName: 'Incomplete Role',
      selected: true,
      // Missing description and organization
    }

    await wrapper.setProps({
      role: incompleteRole,
    })

    const columns = wrapper.findAll('.ion-col')

    // First column should be the toggle
    expect(columns[0].find('.toggle-container').exists()).toBe(true)

    // Second column should have the role name
    expect(columns[1].text()).toBe(incompleteRole.roleName)

    // Third column should be empty
    expect(columns[2].text()).toBe('')

    // Fourth column should be empty
    expect(columns[3].text()).toBe('')
  })
})
