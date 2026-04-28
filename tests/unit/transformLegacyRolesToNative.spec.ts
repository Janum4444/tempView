import { describe, it, expect, vi, beforeEach } from 'vitest'
import { transformLegacyRolesToNative } from '../../src/utils/transformLegacyRolesToNative'
import { useOrganizationsStore } from '../../src/store/organizations'

// Mock the organizations store
vi.mock('@/store/organizations', () => ({
  useOrganizationsStore: vi.fn(),
}))

describe('transformLegacyRolesToNative', () => {
  let organizationsStoreMock: any

  beforeEach(() => {
    // Reset all mocks
    vi.resetAllMocks()

    // Mock the organizations store
    organizationsStoreMock = {
      fetchOrganizationById: vi.fn(),
      getOrganizationParentTree: vi.fn(),
      getAppOrganizationById: vi.fn(),
      getOrganizationById: vi.fn(),
      appOrganizations: [],
    }
    vi.mocked(useOrganizationsStore).mockReturnValue(organizationsStoreMock)
  })

  it('transforms legacy roles to native roles correctly', async () => {
    const user = {
      roles: [{ id: 'role1', name: 'Role 1' }],
      virtualTenantOrganizations: [
        {
          virtualTenantId: 'vto1',
          organizations: {
            assigned: ['org1', 'org2'],
            restricted: ['org3'],
          },
          roles: [{ id: 'role1', name: 'Role 1' }],
        },
      ],
      organizations: [{ assigned: ['org4'], restricted: ['org5'] }],
    }
    const application = { id: 'app1', name: 'Application 1' }

    organizationsStoreMock.fetchOrganizationById.mockImplementation(async (id) => ({
      data: {
        organization: { id, name: `Organization ${id}`, classification: 'organization' },
      },
    }))
    organizationsStoreMock.getOrganizationParentTree.mockImplementation(async (id) => [
      { id: `parent-${id}`, name: `Parent of ${id}`, classification: 'organization' },
    ])

    const result = await transformLegacyRolesToNative(user, application)

    expect(result.roles).toHaveLength(1)
    expect(result.roles[0].organizations).toHaveLength(2)
    expect(result.roles[0].rules).toHaveLength(1)
  })

  it('handles invalid orgId gracefully', async () => {
    const user = {
      roles: [{ id: 'role1', name: 'Role 1' }],
      virtualTenantOrganizations: [
        {
          virtualTenantId: 'vto1',
          organizations: {
            assigned: [123], // Invalid orgId
            restricted: ['org3'],
          },
          roles: [{ id: 'role1', name: 'Role 1' }],
        },
      ],
    }
    const application = { id: 'app1', name: 'Application 1' }

    organizationsStoreMock.fetchOrganizationById.mockResolvedValue(undefined)

    const result = await transformLegacyRolesToNative(user, application)

    expect(result.roles).toHaveLength(1)
    expect(result.roles[0].rules).toHaveLength(0)
  })

  it('handles errors in fetching organization data gracefully', async () => {
    const user = {
      roles: [{ id: 'role1', name: 'Role 1' }],
      virtualTenantOrganizations: [
        {
          virtualTenantId: 'vto1',
          organizations: {
            assigned: ['org1'],
            restricted: ['org2'],
          },
          roles: [{ id: 'role1', name: 'Role 1' }],
        },
      ],
    }
    const application = { id: 'app1', name: 'Application 1' }

    organizationsStoreMock.fetchOrganizationById.mockRejectedValue(
      new Error('Failed to fetch organization')
    )
    organizationsStoreMock.getOrganizationParentTree.mockResolvedValue([])

    const result = await transformLegacyRolesToNative(user, application)

    expect(result.roles).toHaveLength(1)
    expect(result.roles[0].organizations).toEqual([])
    expect(result.roles[0].rules).toEqual([])
  })

  it('handles empty user data gracefully', async () => {
    const user = {}
    const application = { id: 'app1', name: 'Application 1' }

    const result = await transformLegacyRolesToNative(user, application)

    expect(result.roles).toEqual([])
  })

  it('skips organizations that cannot be fetched', async () => {
    const user = {
      roles: [{ id: 'role1', name: 'Role 1' }],
      virtualTenantOrganizations: [
        {
          virtualTenantId: 'vto1',
          organizations: {
            assigned: ['org1', 'org2'],
            restricted: ['org3'],
          },
          roles: [{ id: 'role1', name: 'Role 1' }],
        },
      ],
    }
    const application = { id: 'app1', name: 'Application 1' }

    // Mock organization responses
    organizationsStoreMock.fetchOrganizationById.mockImplementation(async (id) => {
      if (id === 'org2') return undefined
      return {
        data: {
          organization: {
            id,
            name: `Organization ${id}`,
            classification: id === 'org1' ? 'organization' : 'tenant',
          },
        },
      }
    })
    organizationsStoreMock.getOrganizationParentTree.mockImplementation(async (id) => [
      { id: `parent-${id}`, name: `Parent of ${id}`, classification: 'organization' },
    ])

    const result = await transformLegacyRolesToNative(user, application)

    expect(result.roles).toHaveLength(1)
    expect(result.roles[0].organizations).toHaveLength(1)
    expect(result.roles[0].organizations[0].id).toBe('org1')
  })
})
