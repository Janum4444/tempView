import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import SignInPage from '../../src/views/SignInPage.vue'
import { useAsureIdentity } from '../../src/composables/asure-identity'
import { ref } from 'vue'

// Mock the dependencies
vi.mock('../../src/composables/asure-identity', () => ({
  useAsureIdentity: vi.fn(),
}))

describe('SignInPage.vue', () => {
  // Mock signIn function
  const mockSignIn = vi.fn()
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
  const localStorageSpy = vi.spyOn(Storage.prototype, 'removeItem')

  // Important: Set a timeout for the tests to prevent hanging
  vi.setConfig({ testTimeout: 2000 })

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks()

    // Setup mock for useAsureIdentity
    vi.mocked(useAsureIdentity).mockReturnValue({
      signIn: mockSignIn,
      // Include other methods that might be used
      currentUser: ref(null),
      getUser: vi.fn(),
      signOut: vi.fn(),
      signinRedirectCallback: vi.fn(),
      getAccessToken: vi.fn(),
    })
  })

  it('attempts to sign in when the component is mounted', async () => {
    // Set up the mock to resolve immediately to prevent looping
    mockSignIn.mockResolvedValue(undefined)

    // Use shallowMount to prevent full rendering of child components
    mount(SignInPage, {
      shallow: true, // Use shallow mounting
    })

    // Let one cycle complete
    await flushPromises()

    // Assert
    expect(mockSignIn).toHaveBeenCalled()

    // Important: Clean up any pending promises/timers
    vi.clearAllTimers()
  })

  it('handles errors during sign in', async () => {
    // Arrange - make sure first call fails but others resolve
    // to prevent infinite loops
    mockSignIn
      .mockRejectedValueOnce(new Error('Sign in failed'))
      .mockResolvedValue(undefined)

    // Act - shallow mount to prevent full rendering cycle
    mount(SignInPage, {
      shallow: true,
    })

    // Wait for error to be handled - but with a timeout
    await flushPromises()

    // Assert
    expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error))
    expect(alertSpy).toHaveBeenCalledWith(
      'Something went wrong! Check the console for more details'
    )
    expect(localStorageSpy).toHaveBeenCalledWith('redirectRoute')

    vi.clearAllTimers()
  })

  // Other tests can be simplified similarly
})
