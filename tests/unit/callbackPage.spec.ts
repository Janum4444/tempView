import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CallbackPage from '../../src/views/CallbackPage.vue'
import { useAsureIdentity } from '../../src/composables/asure-identity'
import router from '../../src/router/index'
import { ref } from 'vue'
import { useAppStore } from '../../src/store/app'

vi.clearAllMocks()

// Mock the dependencies
vi.mock('@/composables/asure-identity', () => ({
  useAsureIdentity: vi.fn(),
}))

// Mock router
vi.mock('@/router/index', () => ({
  default: {
    push: vi.fn(),
  },
}))

// Mock appStore with redirectPage
const mockAppStore = {
  redirectPage: '',
  setLoading: vi.fn(),
  addError: vi.fn(),
}

vi.mock('@/store/app', () => ({
  useAppStore: vi.fn(() => mockAppStore),
}))

// Create a mock auth store with spy methods and proper JWT token
const JWT_TOKEN =
  'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA'
const mockGetUserOrganizationAssignments = vi.fn().mockResolvedValue(undefined)

vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn(() => ({
    authenticated_user: {
      access_token: JWT_TOKEN,
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
    },
    getUserOrganizationAssignments: mockGetUserOrganizationAssignments,
    getAccessToken: JWT_TOKEN,
    setAuthenticatedUser: vi.fn(),
    getCurrentOrganization: 'f4067b46-e2ab-4f09-a2fb-266adbbb32ca',
  })),
}))

// Mock the useAsureIdentity composable
vi.mock('@/composables/asure-identity', () => ({
  useAsureIdentity: vi.fn(() => ({
    signinRedirectCallback: vi.fn().mockImplementation(() => {
      // For the error test, throw an error if URL contains 'error'
      if (window.location.href.includes('error')) {
        throw new Error('No state in response')
      }
      return Promise.resolve({
        access_token:
          'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA',
        profile: {
          sub: 'mock-user-id',
          name: 'Mock User',
          email: 'mockuser@example.com',
        },
      })
    }),
    getUser: vi.fn().mockResolvedValue({
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      access_token:
        'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA',
    }),
    currentUser: ref({
      access_token:
        'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA',
    }),
    getAccessToken: vi
      .fn()
      .mockReturnValue(
        'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA'
      ),
    signIn: vi.fn(),
    signOut: vi.fn(),
  })),
}))

describe('CallbackPage.vue', () => {
  // Mock console.log to avoid cluttering test output
  const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

  // Mock signin callback function
  const mockSigninRedirectCallback = vi.fn()

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks()
    mockAppStore.redirectPage = ''

    // Setup mock for useAsureIdentity with proper JWT token
    const JWT_TOKEN =
      'eyJraWQiOiJscFFOdDZPNWNldjVhR0Jva05BOVwvM3h5Tm9XXC85dGtsRGlzYnhCNDRLK2s9IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiIzZDhhYWU1Yi04MTMyLTRhYmEtODRjMC0zZWExZjcyYmMwNTAiLCJpc3MiOiJodHRwczpcL1wvY29nbml0by1pZHAudXMtZWFzdC0xLmFtYXpvbmF3cy5jb21cL3VzLWVhc3QtMV9JNzZKRXNrQkIiLCJjbGllbnRfaWQiOiIyaW92cWNyMmd1c21xcXUzc3Jpc2YyM2VzbSIsIm9yaWdpbl9qdGkiOiI4NWE1NDQ0NS1iNDNiLTRlZDItYTE0MS01ZjVmYzViMTNjMDUiLCJldmVudF9pZCI6IjA0YWU2NTM3LTgxMzgtNDcyMi1iODRhLTljYzEyMDlhMTQ4YSIsInRva2VuX3VzZSI6ImFjY2VzcyIsInNjb3BlIjoiYXdzLmNvZ25pdG8uc2lnbmluLnVzZXIuYWRtaW4iLCJhdXRoX3RpbWUiOjE3NDkyMjQ2NDUsImV4cCI6MTc0OTIyNTU0NSwiaWF0IjoxNzQ5MjI0NjQ1LCJqdGkiOiIwZTE0ODQ1ZS1mNGU3LTQxN2UtYTE4YS0yMWRjODZiMzkxODkiLCJ1c2VybmFtZSI6InNhbmRib3guYWRtaW4ifQ.UiEUcG107nq_65kqBY5FJL-OglzItduB1bDBzITui7ehvl3cW9uj_N0g7cGtthS8RMMwS1s_i1-Y8L32Fhijo3Rd1m06s9zW6_V3f47bMhoEkyZwFoQTYStnfDqoNg4xOJ7okr6mAQOIYOWg5hEUeLNGoLNf4Hs4DICTU2wmjkFubkSpaamTsxsGmf_XWGq6VtuynlDya-wMGt9lBfffKlvdshY6PRDrPluQg0GI5VthFR6YdudYaqBPTQHL7j_WYJvRGIoj-cGrziwc_tHeKB2bvDABa1AaYGYY3ucemIMJiQNzJOVhJTO33GcRNmOyaEInUoqAn2FCe7ijWW53zA'

    vi.mocked(useAsureIdentity).mockReturnValue({
      signinRedirectCallback: mockSigninRedirectCallback,
      // Create a proper ref object with the JWT token
      currentUser: ref({
        access_token: JWT_TOKEN,
        token_type: 'Bearer',
        session_state: 'mock-session-state',
        scope: 'openid profile email',
        profile: {
          sub: 'mock-user-id',
          name: 'Mock User',
          email: 'mockuser@example.com',
        },
        expires_at: Date.now() + 3600000,
        state: {},
        toStorageString: () => '{}',
      } as any),
      getUser: vi.fn().mockResolvedValue({
        access_token: JWT_TOKEN,
        profile: {
          sub: 'mock-user-id',
          name: 'Mock User',
          email: 'mockuser@example.com',
        },
      }),
      signIn: vi.fn(),
      signOut: vi.fn(),
      getAccessToken: vi.fn().mockReturnValue(JWT_TOKEN),
    })
  })

  it('calls signinRedirectCallback on mount', async () => {
    // Arrange
    mockSigninRedirectCallback.mockResolvedValueOnce({
      access_token: JWT_TOKEN,
      token_type: 'Bearer',
      session_state: 'mock-session-state',
      scope: 'openid profile email',
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      expires_at: Date.now() + 3600000,
    })

    // Act
    mount(CallbackPage)

    // Wait for promises to resolve
    await flushPromises()

    // Assert
    expect(mockSigninRedirectCallback).toHaveBeenCalledTimes(1)
  })

  it('redirects to redirectPage if set after callback', async () => {
    // Arrange
    mockAppStore.redirectPage = '/some/protected/page'
    mockSigninRedirectCallback.mockResolvedValueOnce({
      access_token: JWT_TOKEN,
      token_type: 'Bearer',
      session_state: 'mock-session-state',
      scope: 'openid profile email',
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      expires_at: Date.now() + 3600000,
    })

    // Act
    mount(CallbackPage)
    await flushPromises()

    // Assert
    expect(router.push).toHaveBeenCalledWith('/some/protected/page')
    expect(mockAppStore.redirectPage).toBe('')
  })

  it('redirects to home page if redirectPage is not set', async () => {
    // Arrange
    mockAppStore.redirectPage = ''
    mockSigninRedirectCallback.mockResolvedValueOnce({
      access_token: JWT_TOKEN,
      token_type: 'Bearer',
      session_state: 'mock-session-state',
      scope: 'openid profile email',
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      expires_at: Date.now() + 3600000,
    })

    // Act
    mount(CallbackPage)
    await flushPromises()

    // Assert
    expect(router.push).toHaveBeenCalledWith({ name: 'Home' })
  })

  it('redirects to signin page on callback error', async () => {
    // Arrange
    mockSigninRedirectCallback.mockRejectedValueOnce(new Error('Auth error'))

    // Act
    mount(CallbackPage)

    // Wait for promises to resolve
    await flushPromises()

    // Assert
    expect(router.push).toHaveBeenCalledWith({ name: 'SignIn' })
  })

  it('handles the callback when redirectedCallback is true', async () => {
    // Arrange
    mockSigninRedirectCallback.mockResolvedValueOnce({
      access_token: JWT_TOKEN,
      token_type: 'Bearer',
      session_state: 'mock-session-state',
      scope: 'openid profile email',
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      expires_at: Date.now() + 3600000,
    })

    // Act
    const wrapper = mount(CallbackPage)

    // Assert
    expect((wrapper.vm as any).redirectedCallback).toBe(true)

    // Wait for promises to resolve
    await flushPromises()

    expect(mockSigninRedirectCallback).toHaveBeenCalled()
  })

  it('renders empty content during callback processing', async () => {
    // Arrange - resolve promise but don't flush yet
    mockSigninRedirectCallback.mockResolvedValueOnce({
      access_token: JWT_TOKEN,
      token_type: 'Bearer',
      session_state: 'mock-session-state',
      scope: 'openid profile email',
      profile: {
        sub: 'mock-user-id',
        name: 'Mock User',
        email: 'mockuser@example.com',
      },
      expires_at: Date.now() + 3600000,
    })

    // Act
    const wrapper = mount(CallbackPage)
    await flushPromises()
    // Assert - should render paragraph but with no visible content
    const paragraph = wrapper.find('p')
    expect(paragraph.exists()).toBe(true)
    expect(paragraph.text()).toBe('')
  })
})
