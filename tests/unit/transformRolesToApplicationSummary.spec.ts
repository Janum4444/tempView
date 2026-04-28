import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useOrganizationsStore } from '../../src/store/organizations'
import { useAuthStore } from '../../src/store/auth'
import { useUsersStore } from '../../src/store/users'
import { transformRolesAndRulesToApplicationSummary } from '../../src/utils/transformRolesAndRulesToApplicationSummary'

// Mocks
vi.mock('@/store/organizations', () => ({
  useOrganizationsStore: vi.fn(),
}))
vi.mock('@/store/auth', () => ({
  useAuthStore: vi.fn(),
}))
vi.mock('@/store/users', () => ({
  useUsersStore: vi.fn(),
}))

describe('transformRolesAndRulesToApplicationSummary', () => {
  let organizationsStoreMock: any
  let authStoreMock: any
  let usersStoreMock: any

  beforeEach(() => {
    vi.resetAllMocks()

    organizationsStoreMock = {
      fetchOrganizationById: vi.fn().mockImplementation((id: string) =>
        Promise.resolve({
          data: { organization: { id, classification: 'organization' } },
        })
      ),
      getOrganizationParentTree: vi.fn().mockResolvedValue([]),
      returnChildOrganizations: vi.fn().mockResolvedValue([]),
      getAppOrganizationById: vi.fn(),
      getOrganizationById: vi.fn(),
      appOrganizations: [],
    }
    authStoreMock = {
      getUserContextRoles: [],
    }
    usersStoreMock = {
      getCurrentLegacyUsersByApplicationId: vi.fn().mockReturnValue(null),
    }

    vi.mocked(useOrganizationsStore).mockReturnValue(organizationsStoreMock)
    vi.mocked(useAuthStore).mockReturnValue(authStoreMock)
    vi.mocked(useUsersStore).mockReturnValue(usersStoreMock)
  })

  it('transforms roles into application summaries correctly', async () => {
    const roles = [
      {
        id: 'role1',
        name: 'Role 1',
        displayName: 'Role 1',
        application: { id: 'app1' },
        organization: { id: 'org1', classification: 'organization' },
        tenant: {
          id: 'tenant1',
          classification: 'virtualTenant',
          name: 'VT',
          displayName: 'VT',
        },
        metadata: { key: 'value' },
      },
    ]

    organizationsStoreMock.getOrganizationParentTree.mockResolvedValue([
      { id: 'parent1', classification: 'virtualTenant' },
    ])
    organizationsStoreMock.returnChildOrganizations.mockResolvedValue([
      { id: 'child1', classification: 'organization' },
    ])

    const result = await transformRolesAndRulesToApplicationSummary(roles, [])

    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('app1')
    expect(result[0].organizations).toHaveLength(2) // tenant + enriched org
    expect(result[0].roles).toHaveLength(1)

    const orgWithRelations = result[0].organizations?.find(
      (org: any) => org.id === 'org1'
    )
    // expect(orgWithRelations.parents).toEqual([
    //   { id: 'parent1', classification: 'virtualTenant' },
    // ])
    // expect(orgWithRelations.children).toEqual([
    //   { id: 'child1', classification: 'organization' },
    // ])
  })

  it('handles roles without organizations or tenants gracefully', async () => {
    const roles = [
      {
        id: 'roleOnly',
        name: 'Role Only',
        displayName: 'Role Only',
        application: { id: 'app1' },
        metadata: {},
      },
    ]

    const result = await transformRolesAndRulesToApplicationSummary(roles, [])

    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('app1')
    expect(result[0].organizations).toHaveLength(0)
    expect(result[0].roles).toHaveLength(1)
  })

  it('handles rules with virtual tenant parents correctly (new rules shape)', async () => {
    const roles = [
      {
        id: 'role1',
        name: 'Role 1',
        displayName: 'Role-1',
        application: { id: 'app1' },
      },
    ]

    // IMPORTANT: exclusions come from the separate `rules` arg now
    const rules = [
      {
        id: 'rule1',
        application: { id: 'app1' },
        notAppliesWithinOrganization: [
          {
            id: 'org1',
            classification: 'organization',
            // even if parents are provided here, the transformer sets parents: []
            parents: [{ id: 'parent1', classification: 'virtualTenant' }],
          },
        ],
      },
    ]

    const result = await transformRolesAndRulesToApplicationSummary(roles, rules)

    expect(result).toHaveLength(1)
    expect(result[0].exclusions).toHaveLength(1)

    expect(result[0].exclusions[0]).toMatchObject({
      id: 'rule1',
      applicationId: 'app1',
      organization: {
        id: 'org1',
        classification: 'organization',
        selected: true,
        parents: [],
        expanded: false,
        children: [],
      },
    })
  })

  it('handles empty roles array gracefully', async () => {
    const result = await transformRolesAndRulesToApplicationSummary([], [])
    expect(result).toHaveLength(0)
  })

  it('does not merge role.metadata into summary (current behavior)', async () => {
    const roles = [
      {
        id: 'role1',
        name: 'Role 1',
        displayName: 'Role-1',
        application: { id: 'app1' },
        metadata: { key1: 'value1' },
      },
      {
        id: 'role2',
        name: 'Role 2',
        displayName: 'Role-2',
        application: { id: 'app1' },
        metadata: { key2: 'value2' },
      },
    ]

    const result = await transformRolesAndRulesToApplicationSummary(roles, [])
    expect(result).toHaveLength(1)
    // Current transformer only merges legacy metadata; role.metadata is not merged
    expect(result[0].metadata).toEqual({})
  })
})
