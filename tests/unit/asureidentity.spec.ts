import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Create mock instances for UserManager methods
const mockGetUser = vi.fn()
const mockSigninRedirect = vi.fn()
const mockSignoutRedirect = vi.fn()
const mockSigninRedirectCallback = vi.fn()
const mockSigninSilent = vi.fn()

// Mock stores
vi.mock('@/store/auth', () => ({
  useAuthStore: () => ({
    setAuthenticatedUser: vi.fn(),
    getUserInfo: vi.fn(),
  }),
}))

vi.mock('@/store/app', () => ({
  useAppStore: () => ({
    addError: vi.fn(),
  }),
}))

// Mock oidc-client-ts before importing the composable
vi.mock('oidc-client-ts', () => {
  const UserManager = vi.fn().mockImplementation(function () {
    return {
      getUser: mockGetUser,
      signinRedirect: mockSigninRedirect,
      signoutRedirect: mockSignoutRedirect,
      signinRedirectCallback: mockSigninRedirectCallback,
      signinSilent: mockSigninSilent,
      settings: {
        client_id: 'test-client-id',
        post_logout_redirect_uri: 'http://localhost:3006/',
      },
    }
  })

  const User = vi.fn()

  const Log = {
    setLogger: vi.fn(),
  }

  return {
    UserManager,
    User,
    WebStorageStateStore: vi.fn(),
    Log,
  }
})

describe('useAsureIdentity', () => {
  let mockUser: any
  let useAsureIdentity: any

  beforeEach(async () => {
    mockUser = {
      access_token: 'mock-access-token',
      profile: {
        sub: 'user-123',
        iss: 'https://issuer.example.com',
        aud: 'client-id',
        exp: Math.floor(Date.now() / 1000) + 3600,
        iat: Math.floor(Date.now() / 1000),
      },
      expired: false,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    }

    // Reset all mock functions
    mockGetUser.mockReset()
    mockSigninRedirect.mockReset()
    mockSignoutRedirect.mockReset()
    mockSigninRedirectCallback.mockReset()
    mockSigninSilent.mockReset()

    // Import fresh module instance for each test
    vi.resetModules()
    const module = await import('../../src/composables/asure-identity')
    useAsureIdentity = module.useAsureIdentity
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
  })

  it('should initialize with no user', async () => {
    mockGetUser.mockResolvedValue(null)

    const { currentUser } = useAsureIdentity()

    // Wait for the initial getUser call in the composable
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(currentUser.value).toBeNull()
    expect(mockGetUser).toHaveBeenCalled()
  })

  it('should retrieve user and access token', async () => {
    mockGetUser.mockResolvedValue(mockUser)

    const { currentUser, getUser, getAccessToken } = useAsureIdentity()

    // Wait for initial load and then call getUser
    await new Promise((resolve) => setTimeout(resolve, 50))
    const user = await getUser()

    expect(user).toEqual(mockUser)
    expect(currentUser.value).toEqual(mockUser)
    expect(getAccessToken()).toBe('mock-access-token')
  })

  it('should return null if no user is present when getting token', async () => {
    mockGetUser.mockResolvedValue(null)

    const { getAccessToken } = useAsureIdentity()

    // Wait for initialization
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(getAccessToken()).toBeNull()
  })

  it('should call signinRedirect when signing in', async () => {
    mockGetUser.mockResolvedValue(null)
    mockSigninRedirect.mockResolvedValue(undefined)

    const { signIn } = useAsureIdentity()

    // Wait for initialization
    await new Promise((resolve) => setTimeout(resolve, 50))
    await signIn()

    expect(mockSigninRedirect).toHaveBeenCalledOnce()
  })

  it('should call signoutRedirect when signing out', async () => {
    mockGetUser.mockResolvedValue(null)
    mockSignoutRedirect.mockResolvedValue(undefined)

    const { signOut } = useAsureIdentity()

    // Wait for initialization
    await new Promise((resolve) => setTimeout(resolve, 50))
    await signOut()

    expect(mockSignoutRedirect).toHaveBeenCalledOnce()
  })

  it('should handle signin redirect callback', async () => {
    mockGetUser.mockResolvedValue(null)
    mockSigninRedirectCallback.mockResolvedValue(mockUser)

    const { signinRedirectCallback } = useAsureIdentity()

    // Wait for initialization
    await new Promise((resolve) => setTimeout(resolve, 50))
    const user = await signinRedirectCallback()

    expect(user).toEqual(mockUser)
    expect(mockSigninRedirectCallback).toHaveBeenCalledOnce()
  })
})
