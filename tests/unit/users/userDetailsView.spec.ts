import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UserDetailPage from '../../../src/views/UserDetailPage.vue'
import { useUsersStore } from '../../../src/store/users'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: {} },
})
describe('UserDetailPage.vue', () => {
  let wrapper
  let usersStore

  // Mock user data
  const mockUser = {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    username: 'johndoe',
    email: 'john@example.com',
    mobileNumber: '1234567890',
    avatar: 'https://example.com/avatar.jpg',
    createdAt: '2023-01-01T00:00:00Z',
    organizations: [{ id: 'org1', name: 'Org 1' }],
    roles: [{ id: 'role1', name: 'Role 1' }],
  }

  // Mock route with params
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/users/:id', name: 'UserDetail', component: UserDetailPage }],
  })

  beforeEach(async () => {
    const pinia = createTestingPinia({
      createSpy: vi.fn,
    })

    usersStore = useUsersStore(pinia)
    usersStore.currentUser = { ...mockUser }
    usersStore.fetchUserById = vi.fn().mockResolvedValue()

    // Set router to correct route
    router.push({ name: 'UserDetail', params: { id: mockUser.id } })
    await router.isReady()

    wrapper = mount(UserDetailPage, {
      global: {
        plugins: [pinia, router, i18n],
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
  })

  it('renders the component and breadcrumbs', () => {
    expect(wrapper.find('ion-breadcrumbs').exists()).toBe(true)
    expect(wrapper.text()).toContain(mockUser.firstName)
    expect(wrapper.text()).toContain(mockUser.lastName)
  })

  it('calls fetchUserById on mount with correct id', () => {
    expect(usersStore.fetchUserById).toHaveBeenCalledWith(mockUser.id)
  })

  it('passes user props to UserProfile', () => {
    const userProfile = wrapper.findComponent({ name: 'UserProfile' })
    expect(userProfile.exists()).toBe(true)
    expect(userProfile.props('username')).toBe(mockUser.username)
    expect(userProfile.props('firstName')).toBe(mockUser.firstName)
    expect(userProfile.props('lastName')).toBe(mockUser.lastName)
    expect(userProfile.props('email')).toBe(mockUser.email)
    expect(userProfile.props('phone')).toBe(mockUser.mobileNumber)
    expect(userProfile.props('avatarUrl')).toBe(mockUser.avatar)
    expect(userProfile.props('createdAt')).toBe(mockUser.createdAt)
  })
})
