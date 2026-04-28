import { describe, it, expect } from 'vitest'
import { expandRoles } from '../../src/utils/expandRoles'

describe('expandRoles', () => {
  it('expands roles with multiple applications, tenants, and organizations', () => {
    const roles = [
      {
        id: 'role1',
        applications: [{ id: 'app1' }, { id: 'app2' }],
        tenants: [{ id: 'tenant1' }, { id: 'tenant2' }],
        organizations: [{ id: 'org1' }, { id: 'org2' }],
      },
    ]

    const result = expandRoles(roles)

    expect(result).toHaveLength(2) // Only unique role id + organization id combinations
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'role1',
          organization: { id: 'org1' },
        }),
        expect.objectContaining({
          id: 'role1',
          organization: { id: 'org2' },
        }),
      ])
    )
  })

  it('handles roles with missing applications, tenants, or organizations', () => {
    const roles = [
      {
        id: 'role1',
        applications: [],
        tenants: [{ id: 'tenant1' }],
        organizations: [{ id: 'org1' }],
      },
    ]

    const result = expandRoles(roles)

    expect(result).toHaveLength(1) // 1 tenant * 1 organization
    expect(result[0]).toEqual(
      expect.objectContaining({
        id: 'role1',
        application: null,
        tenant: { id: 'tenant1' },
        organization: { id: 'org1' },
      })
    )
  })

  it('handles roles with no tenants or organizations', () => {
    const roles = [
      {
        id: 'role1',
        applications: [{ id: 'app1' }],
        tenants: [],
        organizations: [],
      },
    ]

    const result = expandRoles(roles)

    expect(result).toHaveLength(1) // 1 application
    expect(result[0]).toEqual(
      expect.objectContaining({
        id: 'role1',
        application: { id: 'app1' },
        tenant: null,
        organization: null,
      })
    )
  })

  it('handles an empty roles array gracefully', () => {
    const roles: any[] = []

    const result = expandRoles(roles)

    expect(result).toHaveLength(0)
  })

  it('removes original arrays and adds selected property', () => {
    const roles = [
      {
        id: 'role1',
        applications: [{ id: 'app1' }],
        tenants: [{ id: 'tenant1' }],
        organizations: [{ id: 'org1' }],
      },
    ]

    const result = expandRoles(roles)

    expect(result[0]).not.toHaveProperty('applications')
    expect(result[0]).not.toHaveProperty('tenants')
    expect(result[0]).not.toHaveProperty('organizations')
    expect(result[0]).toHaveProperty('selected', false)
  })
})
