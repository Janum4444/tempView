import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import SignOutPage from '../../src/views/SignOutPage.vue'
import { useAsureIdentity } from '../../src/composables/asure-identity'
import { nextTick, ref } from 'vue'

// Mock dependencies
vi.mock('@/composables/asure-identity', () => ({
  useAsureIdentity: vi.fn(),
}))

describe('SignOutPage.vue', () => {
  // Mock signOut function and other dependencies
  const mockSignOut = vi.fn()
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
  const localStorageSpy = vi.spyOn(Storage.prototype, 'removeItem')

  // Set test timeout to prevent hanging tests
  vi.setConfig({ testTimeout: 2000 })

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks()

    // Setup mock for useAsureIdentity
    vi.mocked(useAsureIdentity).mockReturnValue({
      signOut: mockSignOut,
      currentUser: ref(null),
      getUser: vi.fn(),
      signIn: vi.fn(),
      signinRedirectCallback: vi.fn(),
      getAccessToken: vi.fn(),
    })

    // Mock implementation for signOut to prevent infinite loops
    mockSignOut.mockResolvedValue(undefined)
  })

  it('attempts to sign out when rendered', async () => {
    // Use a wrapper function to modify the component's setup
    const wrapper = mount(SignOutPage, {
      shallow: true,
    })

    // Wait for the async function in the template to be called
    await flushPromises()

    // Assert
    expect(mockSignOut).toHaveBeenCalledTimes(1)

    // Clean up
    vi.clearAllTimers()
  })

  it('shows "Please wait..." during sign out', async () => {
    // Create a promise that we can manually control
    let resolveSignOut: (value: unknown) => void
    const signOutPromise = new Promise((resolve) => {
      resolveSignOut = resolve
    })
    mockSignOut.mockReturnValueOnce(signOutPromise)

    // Mount with modification to prevent template from executing the function
    const wrapper = mount(SignOutPage, {
      shallow: true,
    })

    // Manually call the function in a controlled way
    const vm = wrapper.vm as any
    vm.attemptSignOut()

    // Let component update
    await nextTick()
    const loadingCard = wrapper.find('ion-loading')
    // At this point isSigningIn should be true
    expect(loadingCard.exists()).toBe(true)

    // Resolve the sign out promise
    resolveSignOut!(undefined)
    await flushPromises()

    // Clean up
    vi.clearAllTimers()
  })

  it('handles errors during sign out', async () => {
    // Make first call fail, then subsequent calls succeed
    mockSignOut
      .mockRejectedValueOnce(new Error('Sign out failed'))
      .mockResolvedValue(undefined)

    // Mount with shallow to prevent template execution loop
    mount(SignOutPage, {
      shallow: true,
    })

    // Wait for error to be handled
    await flushPromises()

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error))
    expect(alertSpy).toHaveBeenCalledWith(
      'Something went wrong! Check the console for more details'
    )
    expect(localStorageSpy).toHaveBeenCalledWith('redirectRoute')

    // Clean up
    vi.clearAllTimers()
  })

  it('sets isSigningIn to false after sign out completes', async () => {
    // Mount with shallow to prevent template execution loop
    const wrapper = mount(SignOutPage, {
      shallow: true,
    })

    // Manually call the function
    const vm = wrapper.vm as any
    await vm.attemptSignOut()

    // Assert
    expect(vm.isSigningIn).toBe(false)

    // Clean up
    vi.clearAllTimers()
  })

  it('sets isSigningIn to false even when sign out fails', async () => {
    // Mock a failure
    mockSignOut.mockRejectedValueOnce(new Error('Sign out failed'))

    // Mount with shallow to prevent template execution loop
    const wrapper = mount(SignOutPage, {
      shallow: true,
    })

    // Get VM and call function directly
    const vm = wrapper.vm as any
    try {
      await vm.attemptSignOut()
    } catch (e) {
      // Ignore error
    }

    // Assert
    expect(vm.isSigningIn).toBe(false)

    // Clean up
    vi.clearAllTimers()
  })
})
