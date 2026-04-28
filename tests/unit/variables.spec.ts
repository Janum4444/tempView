import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('Environment Variables', () => {
  const originalEnv = { ...import.meta.env }

  beforeEach(() => {
    // Mock import.meta.env
    vi.stubGlobal('import.meta', {
      env: {
        VITE_APP_ASURE_IDENTITY_DOMAIN: 'https://auth.test.domain',
        VITE_APP_CLIENT_ID: 'test-client-id',
      },
    })
  })

  afterEach(() => {
    // Reset the environment
    vi.stubGlobal('import.meta', { env: originalEnv })
  })

  it('should have required environment variables', async () => {
    // Dynamic import to ensure it uses our mocked environment
    const { useAsureIdentity } = await import('../../src/composables/asure-identity')

    // Just instantiate to verify it doesn't throw due to missing env vars
    expect(() => useAsureIdentity()).not.toThrow()
  })

  it('should fail gracefully if environment variables are missing', async () => {
    // Remove required env vars
    vi.stubGlobal('import.meta', {
      env: {},
    })

    // Dynamic import to ensure it uses our mocked environment
    const { useAsureIdentity } = await import('../../src/composables/asure-identity')

    // Should handle undefined env vars
    expect(() => useAsureIdentity()).not.toThrow()
    // The composable should still be created, even if auth won't work properly
    const auth = useAsureIdentity()
    expect(auth).toBeDefined()
  })
})
