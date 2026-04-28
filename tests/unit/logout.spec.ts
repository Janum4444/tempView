import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Logout from '../../src/components/layout/header/shared/Logout.vue'
import { logOutOutline } from 'ionicons/icons'

describe('Logout.vue', () => {
  // Create a mock router to verify navigation
  const mockRouter = {
    push: vi.fn(),
  }

  // Helper function to mount component with dependencies
  const createWrapper = () => {
    return mount(Logout, {
      global: {
        mocks: {
          $router: mockRouter,
        },
      },
    })
  }

  it('renders the logout icon', () => {
    const wrapper = createWrapper()
    const iconElement = wrapper.find('ion-icon')
    expect(iconElement.exists()).toBe(true)
    expect(wrapper.vm.logOutOutline).toBe(logOutOutline)
  })

  it('navigates to SignOut when clicked', async () => {
    const wrapper = createWrapper()

    // Reset the mock call count before testing
    mockRouter.push.mockClear()

    // Find and click the icon

    const iconElement = wrapper.find('ion-icon')
    await iconElement.trigger('click')

    // Verify router was called with correct route name
    expect(mockRouter.push).toHaveBeenCalledTimes(1)
    expect(mockRouter.push).toHaveBeenCalledWith({ name: 'SignOut' })
  })

  it('has pointer cursor style', () => {
    const wrapper = createWrapper()

    // Get the component's CSS
    const style = wrapper.findComponent(Logout).attributes('style')

    // Since styles are scoped and applied at runtime, we check the rendered class instead
    const iconElement = wrapper.find('ion-icon')
    expect(iconElement.exists()).toBe(true)

    // Check that the component has the correct style in its <style> block
    // This is a bit of a workaround since we can't directly test scoped styles
    const styleBlock = Logout.__file
      ? require('fs').readFileSync(Logout.__file, 'utf8')
      : wrapper.vm.$options.style

    expect(styleBlock).toContain('cursor: pointer')
  })
})
