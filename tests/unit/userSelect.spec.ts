import { mount, VueWrapper } from '@vue/test-utils'
import UserSelect from '@/components/shared/UserSelect.vue'
import { beforeEach, it, expect, describe, vi } from 'vitest'

const users = [
  { id: 1, name: 'Alice', username: 'alice', email: 'alice@example.com', phone: '123' },
  { id: 2, name: 'Bob', username: 'bob', email: 'bob@example.com', phone: '456' },
]

const global = {
  mocks: {
    $t: (msg: string) => msg, 
  },
}

describe('UserSelect.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(UserSelect, {
      props: {
        users,
        placeholder: 'Select Users',
      },
      global,
    })
  })

  it('renders the placeholder correctly', () => {
    const input = wrapper.find('input')
    expect(input.attributes('placeholder')).toBe('Select Users')
  })

  it('opens dropdown on input focus', async () => {
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.vm.isOpen).toBe(true)
  })

  it('toggles dropdown when wrapper is clicked', async () => {
    const wrapperDiv = wrapper.find('.select-wrapper')
    expect(wrapper.vm.isOpen).toBe(false)
    await wrapperDiv.trigger('click')
    expect(wrapper.vm.isOpen).toBe(true)
    await wrapperDiv.trigger('click')
    expect(wrapper.vm.isOpen).toBe(false)
  })

  it('filters users based on search query', async () => {
    wrapper.vm.searchQuery = 'alice'
    await wrapper.vm.filterUsers()
    expect(wrapper.vm.filteredUsers).toEqual([
      {
        id: 1,
        name: 'Alice',
        username: 'alice',
        email: 'alice@example.com',
        phone: '123',
      },
    ])
  })

  it('selects and deselects a user', async () => {
    await wrapper.find('.select-wrapper').trigger('click')
    const userCheckboxes = wrapper.findAll(
      '.dropdown-content .option input[type="checkbox"]'
    )

    // Select user
    await userCheckboxes[1].setChecked()
    expect(wrapper.vm.selectedUsers).toContain(1)

    // Deselect user
    await userCheckboxes[1].setChecked(false)
    expect(wrapper.vm.selectedUsers).not.toContain(1)
  })

  it('selects all users when "All Users" is checked', async () => {
    await wrapper.find('.select-wrapper').trigger('click')
    const allUsersCheckbox = wrapper.findAll(
      '.dropdown-content .option input[type="checkbox"]'
    )[0]
    await allUsersCheckbox.setChecked()
    expect(wrapper.vm.selectedUsers).toEqual([1, 2])
  })

  it('clears selection when "Clear" button is clicked', async () => {
    wrapper.vm.selectedUsers = [1, 2]
    await wrapper.find('.select-wrapper').trigger('click')
    await wrapper.find('.btn-clear').trigger('click')
    expect(wrapper.vm.selectedUsers).toEqual([])
  })

  it('emits selected users when "Apply" button is clicked', async () => {
    wrapper.vm.selectedUsers = [1]
    await wrapper.find('.select-wrapper').trigger('click')
    await wrapper.find('.btn-apply').trigger('click')

    expect(wrapper.emitted('selection-changed')).toBeTruthy()
    expect(wrapper.emitted('selection-changed')[0][0]).toEqual([
      {
        id: 1,
        name: 'Alice',
        username: 'alice',
        email: 'alice@example.com',
        phone: '123',
      },
    ])
  })

  it('should clear selection when isAllSelected is true', async () => {
    wrapper.vm.selectedUsers = [1, 2]
    await wrapper.vm.$nextTick()
    wrapper.vm.toggleSelectAll()
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.selectedUsers).toEqual([])
  })

  it('closes dropdown when clicking outside', async () => {
    await wrapper.find('.select-wrapper').trigger('click')
    expect(wrapper.vm.isOpen).toBe(true)

    document.body.click()
    await new Promise((resolve) => setTimeout(resolve)) // let event propagate

    expect(wrapper.vm.isOpen).toBe(false)
  })

  it('emits empty array when "Apply" clicked with no selection', async () => {
    await wrapper.find('.select-wrapper').trigger('click')
    await wrapper.find('.btn-apply').trigger('click')

    expect(wrapper.emitted('selection-changed')).toBeTruthy()
    expect(wrapper.emitted('selection-changed')[0][0]).toEqual([])
  })

  it('removes click event listener on unmount', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener')

    wrapper.unmount()

    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function))
    removeSpy.mockRestore()
  })

  it('closes the dropdown and resets search and filteredUsers when closeDropdown is called', async () => {
    wrapper.vm.isOpen = true
    wrapper.vm.searchQuery = 'alice'
    wrapper.vm.filteredUsers = []

    wrapper.vm.closeDropdown()

    expect(wrapper.vm.isOpen).toBe(false)
    expect(wrapper.vm.searchQuery).toBe('')
    expect(wrapper.vm.filteredUsers).toEqual(users)
  })
  it('opens the dropdown when openDropdown is called', async () => {
    wrapper.vm.isOpen = false
    wrapper.vm.openDropdown()
    expect(wrapper.vm.isOpen).toBe(true)
  })
  it('updates searchQuery, filters users, and opens dropdown on input', async () => {
    const input = wrapper.find('input.input-field')

    // Initially dropdown is closed
    expect(wrapper.vm.isOpen).toBe(false)

    // Simulate input focus
    await input.trigger('focus')
    expect(wrapper.vm.isOpen).toBe(true)

    // Simulate typing in input
    await input.setValue('Alice')

    // searchQuery updates
    expect(wrapper.vm.searchQuery).toBe('Alice')

    // filteredUsers updates correctly
    expect(wrapper.vm.filteredUsers).toEqual([
      {
        id: 1,
        name: 'Alice',
        username: 'alice',
        email: 'alice@example.com',
        phone: '123',
      },
    ])
  })
})
