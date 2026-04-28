import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getRoles,
  getMetaData,
  getUser,
  putUser,
  postUser,
} from '../../src/graphql/domain_api_requests'
import { useAuthStore } from '../../src/store/auth'
import { useAppStore } from '../../src/store/app'
import { useOrganizationsStore } from '../../src/store/organizations'
import { useApplicationStore } from '../../src/store/applications'

vi.mock('../../src/store/auth', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('../../src/store/app', () => ({
  useAppStore: vi.fn(),
}))

vi.mock('../../src/store/organizations', () => ({
  useOrganizationsStore: vi.fn(),
}))

vi.mock('../../src/store/applications', () => ({
  useApplicationStore: vi.fn(),
}))

describe('domain_api_requests', () => {
  let authStoreMock: any
  let appStoreMock: any
  let organizationsStoreMock: any
  let applicationStoreMock: any

  beforeEach(() => {
    vi.resetAllMocks()

    authStoreMock = {
      getAccessToken: vi.fn(),
      getTenantId: 'tenant1',
    }
    appStoreMock = {
      addError: vi.fn(),
    }
    organizationsStoreMock = {
      getOrganizationNameById: vi.fn(),
    }
    applicationStoreMock = {
      getApplicationClientIdById: vi.fn(),
    }

    vi.mocked(useAuthStore).mockReturnValue(authStoreMock)
    vi.mocked(useAppStore).mockReturnValue(appStoreMock)
    vi.mocked(useOrganizationsStore).mockReturnValue(organizationsStoreMock)
    vi.mocked(useApplicationStore).mockReturnValue(applicationStoreMock)
  })

  describe('getRoles', () => {
    it('fetches roles successfully', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')
      applicationStoreMock.getApplicationClientIdById.mockReturnValue('mockClientId')

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({
          results: [
            {
              organizationId: 'org1',
              roles: [{ id: 'role1', name: 'Role 1' }],
            },
          ],
        }),
      })

      organizationsStoreMock.getOrganizationNameById.mockReturnValue('Organization 1')

      const result = await getRoles('app1', [{ id: 'org1', parents: [] }])

      expect(result).toEqual([
        {
          id: 'role1',
          displayName: 'Role 1',
          organization: { id: 'org1' },
        },
      ])
    })

    it('handles authentication errors', async () => {
      authStoreMock.getAccessToken.mockReturnValue(null)

      const result = await getRoles('app1', [])

      expect(result).toEqual([])
    })

    it('handles fetch errors', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')
      applicationStoreMock.getApplicationClientIdById.mockReturnValue('mockClientId')

      global.fetch = vi.fn().mockRejectedValue(new Error('Fetch failed'))

      const result = await getRoles('app1', [])

      expect(result).toEqual([])
    })
  })

  describe('getMetaData', () => {
    it('fetches metadata successfully', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')
      applicationStoreMock.getApplicationClientIdById.mockReturnValue('mockClientId')

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ key: 'value' }),
      })

      const result = await getMetaData('app1', { parents: [] })

      expect(result).toEqual({ key: 'value' })
    })

    it('handles authentication errors', async () => {
      authStoreMock.getAccessToken.mockReturnValue(null)

      const result = await getMetaData('app1', { parents: [] })

      expect(result).toEqual({})
    })
  })

  describe('getUser', () => {
    it('fetches user successfully', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ id: 'user1' }),
      })

      const result = await getUser('user1', 'app1', ['vt1'])

      expect(result).toEqual({ id: 'user1' })
    })

    it('handles authentication errors', async () => {
      authStoreMock.getAccessToken.mockReturnValue(null)

      const result = await getUser('user1', 'app1', ['vt1'])

      expect(result).toEqual({})
    })
  })

  describe('putUser', () => {
    it('updates user successfully', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')

      global.fetch = vi.fn().mockResolvedValue({
        status: 204,
      })

      const result = await putUser('user1', 'app1', {}, 'tenant1', ['vt1'])

      expect(result).toEqual({ success: true, value: 'app1' })
    })

    it('handles errors during user update', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
      })

      const result = await putUser('user1', 'app1', {}, 'tenant1', ['vt1'])

      expect(result).toEqual({
        success: false,
        error: 'HTTP error! status: 400',
        value: 'app1',
      })
      expect(appStoreMock.addError).toHaveBeenCalledWith({
        name: 'Error updating user',
        message: 'HTTP error! status: 400',
      })
    })
  })

  describe('postUser', () => {
    it('creates user successfully', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')

      global.fetch = vi.fn().mockResolvedValue({
        status: 204,
      })

      const result = await postUser('app1', {}, 'tenant1', ['vt1'])

      expect(result).toEqual({ success: true, value: 'app1' })
    })

    it('handles errors during user creation', async () => {
      authStoreMock.getAccessToken.mockReturnValue('mockAccessToken')

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
      })

      const result = await postUser('app1', {}, 'tenant1', ['vt1'])

      expect(result).toEqual({
        success: false,
        error: 'HTTP error! status: 400',
        value: 'app1',
      })
      expect(appStoreMock.addError).toHaveBeenCalledWith({
        name: 'Error creating user',
        message: 'HTTP error! status: 400',
      })
    })
  })
})
