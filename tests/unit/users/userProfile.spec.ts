import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import UserProfile from '../../../src/components/cards/userDetail/UserProfile.vue'
import { formatDate } from '../../../src/utils/utils'
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: { } },
})
describe('UserProfile.vue', () => {
  const defaultProps = {
    username: 'johndoe',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    createdAt: '2023-01-01T12:00:00Z',
  }

  const mockProps = {
    username: 'johndoe',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '1234567890',
    avatarUrl: 'https://example.com/avatar.jpg',
    createdAt: '2023-01-01T00:00:00Z',
  }

  it('renders user profile with required props', () => {
    const wrapper = mount(UserProfile, {
      props: defaultProps,
    })

    expect(wrapper.text()).toContain('John Doe')
    expect(wrapper.text()).toContain('johndoe')
    expect(wrapper.text()).toContain('john.doe@example.com')
    expect(wrapper.text()).toContain(formatDate(defaultProps.createdAt))
  })

  it('displays phone number when provided', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        phone: '555-123-4567',
      },
    })

    expect(wrapper.text()).toContain('userDetailsSummary.userProfile.phone')
    expect(wrapper.text()).toContain('555-123-4567')
  })

  it('does not display phone row when phone is not provided', () => {
    const wrapper = mount(UserProfile, {
      props: defaultProps,
    })

    expect(wrapper.text()).not.toContain('Phone:')
  })

  it('displays avatar image when avatarUrl is provided', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        avatarUrl: 'https://example.com/avatar.jpg',
      },
    })

    const avatar = wrapper.find('ion-avatar img')
    expect(avatar.exists()).toBe(true)
    expect(avatar.attributes('src')).toBe('https://example.com/avatar.jpg')
    expect(avatar.attributes('alt')).toBe('John Doe')
  })

  it('displays placeholder avatar with initials when avatarUrl is not provided', () => {
    const wrapper = mount(UserProfile, {
      props: defaultProps,
    })

    const placeholderAvatar = wrapper.find('.placeholder-avatar')
    expect(placeholderAvatar.exists()).toBe(true)
    expect(placeholderAvatar.text()).toBe('JD')
  })

  it('selects correct color scheme based on first name a-e', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        firstName: 'Alice',
      },
    })

    const vm = wrapper.vm as any
    expect(vm.backgroundColor).toBe('#F9D6A5')
    expect(vm.fontColor).toBe('#755017')
  })
  it('selects correct color scheme based on first name f-j', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        firstName: 'George',
      },
    })

    const vm = wrapper.vm as any
    expect(vm.backgroundColor).toBe('#FFC0C2')
    expect(vm.fontColor).toBe('#610004')
  })
  it('selects correct color scheme based on first name k-o', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        firstName: 'Liam',
      },
    })

    const vm = wrapper.vm as any
    expect(vm.backgroundColor).toBe('#85F1FF')
    expect(vm.fontColor).toBe('#006C93')
  })
  it('selects correct color scheme based on first name p-t', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        firstName: 'Polivia',
      },
    })

    const vm = wrapper.vm as any
    expect(vm.backgroundColor).toBe('#A8BCF9')
    expect(vm.fontColor).toBe('#213265')
  })
  it('selects correct color scheme based on first name u-z', () => {
    const wrapper = mount(UserProfile, {
      props: {
        ...defaultProps,
        firstName: 'Zara',
      },
    })

    const vm = wrapper.vm as any
    expect(vm.backgroundColor).toBe('#8DE1FF')
    expect(vm.fontColor).toBe('#00516C')
  })

  it('renders the component and displays user info', () => {
    const wrapper = mount(UserProfile, {
      props: { ...mockProps },
      global: {
        plugins: [i18n],
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })

    expect(wrapper.text()).toContain(mockProps.username)
    expect(wrapper.text()).toContain(mockProps.firstName)
    expect(wrapper.text()).toContain(mockProps.lastName)
    expect(wrapper.text()).toContain(mockProps.email)
    expect(wrapper.text()).toContain(mockProps.phone)
  })

  it('renders avatar image if avatarUrl is provided', () => {
    const wrapper = mount(UserProfile, {
      props: { ...mockProps },
      global: {
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe(mockProps.avatarUrl)
  })

  it('displays createdAt date if provided', () => {
    const wrapper = mount(UserProfile, {
      props: { ...mockProps },
      global: {
        mocks: {
          $t: (msg: string) => msg,
        },
      },
    })
    expect(wrapper.text()).toContain('01/01/2023')
  })
})
