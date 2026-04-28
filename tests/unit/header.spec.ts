import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Header from '../../src/components/layout/header/Header.vue'
import DesktopHeader from '../../src/components/layout/header/desktop/DesktopHeader.vue'
import { createRouter, createMemoryHistory } from 'vue-router'

// Mock the DesktopHeader component
vi.mock('@/components/layout/header/desktop/DesktopHeader.vue', () => ({
  default: {
    name: 'DesktopHeader',
    template: '<div data-testid="desktop-header">Desktop Header Mock</div>',
  },
}))

// Create a mock router outside the describe block
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: {},
      meta: { title: 'Home Page' },
    },
    {
      path: '/about',
      name: 'About',
      component: {},
      meta: { title: 'About Page' },
    },
  ],
})

describe('Header.vue', () => {
  it('renders the DesktopHeader component', () => {
    const wrapper = mount(Header, {
      global: {
        plugins: [router],
        stubs: {
          DesktopHeader: true,
        },
      },
    })

    expect(wrapper.findComponent({ name: 'DesktopHeader' }).exists()).toBe(true)
  })

  it('computes title from route metadata', async () => {
    // Navigate to a route with a title
    await router.push('/about')

    const wrapper = mount(Header, {
      global: {
        plugins: [router],
      },
    })

    // Access the component instance to check computed property
    expect(wrapper.vm.title).toBe('About Page')
  })

  it('handles routes without title metadata', async () => {
    // Add a route without title metadata
    router.addRoute({
      path: '/no-title',
      name: 'NoTitle',
      component: {},
      meta: {}, // No title
      // No title
    })

    // Navigate to the route without title
    await router.push('/no-title')

    const wrapper = mount(Header, {
      global: {
        plugins: [router],
      },
    })

    // Title should be undefined when not provided in route meta
    expect(wrapper.vm.title).toBeUndefined()
  })

  it('updates title when route changes', async () => {
    // Start at home route
    await router.push('/')

    const wrapper = mount(Header, {
      global: {
        plugins: [router],
      },
    })

    // Initial title
    expect(wrapper.vm.title).toBe('Home Page')

    // Change route
    await router.push('/about')

    // Title should update
    expect(wrapper.vm.title).toBe('About Page')
  })
})
