import { mount, VueWrapper } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserSelectTable from '@/components/tables/UserSelectTable.vue'
import en from '../../src/locale/en' 
import { createI18n } from 'vue-i18n'
const mockUsers = [
  {
    id: 1,
    firstName: 'John',
    lastName: 'Doe',
    username: 'johndoe',
    email: 'john@example.com',
    mobileNumber: '1234567890',
  },
  {
    id: 2,
    firstName: 'Jane',
    lastName: 'Smith',
    username: 'janesmith',
    email: 'jane@example.com',
    mobileNumber: '9876543210',
  },
]

const global = {
  mocks: {
    $t: (msg: string) => msg, // mock translation key return
  },
}

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en },
})
describe('UserSelectTable.vue', () => {
  let wrapper: VueWrapper<any>

  beforeEach(() => {
    wrapper = mount(UserSelectTable, {
      props: {
        users: mockUsers,
        selectedUsers: [],
      },
      global: {
        plugins: [i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      },
    })
  })

  it('renders the table headers', () => {
    const headers = wrapper.findAll('.table-header ion-col strong')
    expect(headers).toHaveLength(4)
    expect(headers[0].text()).toBe('Name')
    expect(headers[1].text()).toBe('Username')
    expect(headers[2].text()).toBe('Email')
    expect(headers[3].text()).toBe('Phone Number')

    const icon = wrapper.find('.table-header ion-icon')
    expect(icon.exists()).toBe(true)
  })

  it('renders the user list when users are provided', () => {
    const rows = wrapper.findAll('.users-list .user-row')
    expect(rows.length).toBe(mockUsers.length)
  })

  it('shows empty state when user list is empty', async () => {
    await wrapper.setProps({ users: [] })

    const emptyMsg = wrapper.find('.empty-state')
    expect(emptyMsg.exists()).toBe(true)
    expect(emptyMsg.text()).toContain("You haven't selected anything yet.")
  })

  it('adds "selected" class when user is selected', async () => {
    await wrapper.setProps({ selectedUsers: [1] })

    const selectedRow = wrapper.find('.user-row.selected')
    expect(selectedRow.exists()).toBe(true)
    expect(selectedRow.text()).toContain('John Doe')
  })

  it('emits toggle-user-selection when a user row is clicked', async () => {
    const userRow = wrapper.find('.user-row')
    await userRow.trigger('click')

    expect(wrapper.emitted('toggle-user-selection')).toBeTruthy()
    expect(wrapper.emitted('toggle-user-selection')?.[0]).toEqual([1])
  })

  it('checkbox is checked when user is selected', async () => {
    await wrapper.setProps({ selectedUsers: [1] })
    const firstCheckbox = wrapper.find('.user-row input[type="checkbox"]')
    expect((firstCheckbox.element as HTMLInputElement).checked).toBe(true)
  })

  it('checkbox is unchecked when user is not selected', async () => {
    await wrapper.setProps({ selectedUsers: [] })
    const firstCheckbox = wrapper.find('.user-row input[type="checkbox"]')
    expect((firstCheckbox.element as HTMLInputElement).checked).toBe(false)
  })

  it('renders the empty state description when no users are present', async () => {
    await wrapper.setProps({ users: [] })
    const emptyState = wrapper.find('.empty-state')
    expect(emptyState.text()).toContain("You haven't selected anything yet.")
  })

  it('calls toggleUserSelection method directly to ensure coverage', async () => {
    const wrapper = mount(UserSelectTable, {
      props: {
        users: [
          {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            username: 'john',
            email: 'john@example.com',
            mobileNumber: '123',
          },
        ],
        selectedUsers: [],
      },
      global: {
        mocks: { $t: (msg) => msg },
      },
    })

    wrapper.vm.toggleUserSelection(1)

    expect(wrapper.emitted('toggle-user-selection')).toBeTruthy()
    expect(wrapper.emitted('toggle-user-selection')[0]).toEqual([1])
  })
})
