import { UserRole } from '@/common/types'
import { useOrganizationsStore } from '@/store/organizations'
import { useUsersStore } from '@/store/users'

interface ApplicationSummary {
  id: string
  organizations: any[]
  groups: any[]
  roles: Array<UserRole>
  exclusions: any[]
  metadata: Record<string, any>
  status: 0 | 1 | 2
}

/* ----------------------------- helpers ----------------------------- */

const cleanId = (id: string) =>
  typeof id === 'string' && id.includes(':') ? id.split(':')[1] : id

const dedupeBy = <T, K>(items: T[], key: (x: T) => K) => {
  const m = new Map<K, T>()
  items.forEach((it) => m.set(key(it), it))
  return Array.from(m.values())
}

/** which org IDs should we assign for this legacy user in this app? */
const getLegacyAssignedOrgIds = (
  legacyUser: any,
  contextOrgId?: string | null
): string[] => {
  if (!legacyUser) return []

  // Prefer VTO shape when present
  if (
    Array.isArray(legacyUser.virtualTenantOrganizations) &&
    legacyUser.virtualTenantOrganizations.length
  ) {
    // Try to find vt(s) to use:
    let vtList: any[] = []

    if (contextOrgId) {
      // 1) direct vt id match
      vtList = legacyUser.virtualTenantOrganizations.filter(
        (v: any) => v.virtualTenantId === contextOrgId
      )

      // 2) if no direct match, see whether contextOrgId is an org id inside any VTO (assigned or restricted)
      if (vtList.length === 0) {
        vtList = legacyUser.virtualTenantOrganizations.filter((v: any) => {
          const assigned = (v.organizations?.assigned ?? []).map(cleanId)
          const restricted = (v.organizations?.restricted ?? []).map(cleanId)
          if (
            assigned.includes(cleanId(contextOrgId)) ||
            restricted.includes(cleanId(contextOrgId))
          )
            return true
          // also allow parent-style match if the VTO contains the org as a parent entry (some payloads store parents)
          return false
        })
      }
    }

    // 3) If still empty, fallback: if only one VTO present, use it
    if (vtList.length === 0 && legacyUser.virtualTenantOrganizations.length === 1) {
      vtList = legacyUser.virtualTenantOrganizations
    }

    const source = vtList.length > 0 ? vtList : legacyUser.virtualTenantOrganizations
    const assignedIds = source
      .flatMap((v: any) => {
        const assigned = v.organizations?.assigned ?? []
        // If assigned is empty, use the virtualTenantId as fallback
        return assigned.length > 0 ? assigned : [v.virtualTenantId]
      })
      .map(cleanId)

    return assignedIds
  }

  // NEW: support payloads where legacyUser.organizations is an array of org objects
  if (Array.isArray(legacyUser.organizations) && legacyUser.organizations.length) {
    return legacyUser.organizations
      .map((o: any) => {
        // o may be an object with id or a raw id string
        if (!o) return null
        if (typeof o === 'string') return cleanId(o)
        if (o.id) return cleanId(o.id)
        return null
      })
      .filter(Boolean) as string[]
  }

  // Fallback: top-level organizations.assigned (older shape)
  if (legacyUser?.organizations?.assigned?.length) {
    return legacyUser.organizations.assigned.map(cleanId)
  }

  return []
}

/** merge VTO metadata (matching org) or top-level metadata into the summary */
const mergeLegacyMetadata = (
  summary: ApplicationSummary,
  legacyUser: any,
  contextOrgId?: string | null
) => {
  if (!legacyUser) return
  let meta: any | undefined

  if (
    Array.isArray(legacyUser.virtualTenantOrganizations) &&
    legacyUser.virtualTenantOrganizations.length
  ) {
    // 1) try direct vt id match
    if (contextOrgId) {
      const directVto = legacyUser.virtualTenantOrganizations.find(
        (v: any) => v.virtualTenantId === contextOrgId
      )
      if (directVto?.metadata) meta = directVto.metadata
    }

    // 2) if not direct, try to see if contextOrgId is an org that belongs to a VTO
    if (!meta && contextOrgId) {
      const cleanedContext = cleanId(contextOrgId)
      const vtoMatch = legacyUser.virtualTenantOrganizations.find((v: any) => {
        const assigned = (v.organizations?.assigned ?? []).map(cleanId)
        const restricted = (v.organizations?.restricted ?? []).map(cleanId)
        return assigned.includes(cleanedContext) || restricted.includes(cleanedContext)
      })
      if (vtoMatch?.metadata) meta = vtoMatch.metadata
    }

    // 3) if no contextOrgId but single VTO present, use that one (common case)
    if (!meta && !contextOrgId && legacyUser.virtualTenantOrganizations.length === 1) {
      const only = legacyUser.virtualTenantOrganizations[0]
      if (only?.metadata) meta = only.metadata
    }
  }

  // 4) fallback to top-level metadata if none found above
  if (!meta && legacyUser?.metadata) meta = legacyUser.metadata

  if (meta) {
    summary.metadata = { ...summary.metadata, ...meta }
  }
}

/* ------------------------- main transformer ------------------------- */

export const transformRolesAndRulesToApplicationSummary = async (
  roles: any[],
  rules: any[],
  legacyParentOrgs?: Map<string, any[]>
): Promise<ApplicationSummary[]> => {
  const usersStore = useUsersStore()
  const orgStore = useOrganizationsStore()

  const summaries: Record<string, ApplicationSummary> = {}

  const ensureSummary = (appId: string): ApplicationSummary => {
    if (!summaries[appId]) {
      summaries[appId] = {
        id: appId,
        organizations: [],
        groups: [],
        roles: [],
        exclusions: [],
        metadata: {},
        status: 2,
      }
    }
    return summaries[appId]
  }

  // Helper function to get organization from cache or fetch if needed
  const getOrganizationById = async (orgId: string, applicationId?: string) => {
    const cleanedId = cleanId(orgId)

    // First check if we have it in appOrganizations cache
    if (applicationId) {
      const cachedOrg = orgStore.getAppOrganizationById(applicationId, cleanedId)
      if (cachedOrg) {
        return cachedOrg
      }
    }

    // Check in general organizations cache
    const generalOrg = orgStore.getOrganizationById(cleanedId)
    if (generalOrg) {
      return generalOrg
    }

    // If not cached, fetch and cache it
    try {
      const res = await orgStore.fetchOrganizationById(cleanedId)
      const org = res?.data?.organization
      if (org && applicationId) {
        // Cache it in appOrganizations for this application
        const appOrgEntry = orgStore.appOrganizations.find(
          (app) => app.id === applicationId
        )
        if (appOrgEntry) {
          // Check if org already exists to avoid duplicates
          const exists = appOrgEntry.organizations.some(
            (existingOrg) => existingOrg.id === org.id
          )
          if (!exists) {
            appOrgEntry.organizations.push(org)
          }
        } else {
          orgStore.appOrganizations.push({
            id: applicationId,
            organizations: [org],
            total: 1,
          })
        }
      }
      return org
    } catch (error) {
      console.warn('Failed to fetch organization', cleanedId, error)
      return null
    }
  }

  for (const role of roles) {
    const applicationId: string | undefined = role?.application?.id
    if (!applicationId) continue

    const summary = ensureSummary(applicationId)

    // 3) Legacy user context for this app
    const legacyEntry = usersStore.getCurrentLegacyUsersByApplicationId(applicationId)
    const legacyUser = legacyEntry?.user

    // 4) Organizations and Role Organization
    let roleOrganization = role.organization
    if (roleOrganization && !roleOrganization.description) {
      if (roleOrganization.classification) {
        const fetchedOrg = await getOrganizationById(roleOrganization.id, applicationId)
        if (fetchedOrg) {
          roleOrganization = { ...fetchedOrg, ...roleOrganization }
        }
      } else {
        // set classification to tenant
        roleOrganization.classification = 'tenant'
      }
    }
    if (legacyUser) {
      // For legacy users, assigned orgs (VTO or top-level) are the source of truth
      const contextOrgId = role?.organization?.id ?? null
      const assignedIds = dedupeBy(
        getLegacyAssignedOrgIds(legacyUser, contextOrgId).map((id) => ({ id })),
        (x) => x.id
      ).map((x) => x.id)

      // helper to resolve parents: prefer legacyParentOrgs, then legacyUser VTO mappings
      const resolveParents = (orgId: string) => {
        const cleaned = cleanId(orgId)
        let parents = legacyParentOrgs?.get(cleaned) || []
        if (
          (!parents || parents.length === 0) &&
          Array.isArray(legacyUser.virtualTenantOrganizations)
        ) {
          // find VTO that contains this org id
          let vto = legacyUser.virtualTenantOrganizations.find((v: any) => {
            const assigned = (v.organizations?.assigned ?? []).map(cleanId)
            const restricted = (v.organizations?.restricted ?? []).map(cleanId)
            return assigned.includes(cleaned) || restricted.includes(cleaned)
          })
          // fallback to single VTO if only one present
          if (!vto && legacyUser.virtualTenantOrganizations.length === 1) {
            vto = legacyUser.virtualTenantOrganizations[0]
          }
          if (vto && vto.virtualTenantId) {
            parents = [
              {
                id: vto.virtualTenantId,
                name: '',
                displayName: (vto as any)?.displayName || '',
                classification: 'virtualTenant',
              },
            ]
          } else {
            // Debug: no VTO match found for this orgId
            console.debug('[transformRolesAndRules] resolveParents: no VTO match', {
              orgId: cleaned,
              legacyVTOs:
                legacyUser.virtualTenantOrganizations?.map((v: any) => ({
                  virtualTenantId: v.virtualTenantId,
                  assigned: (v.organizations?.assigned ?? []).map(cleanId),
                  restricted: (v.organizations?.restricted ?? []).map(cleanId),
                })) || [],
              legacyParentOrgsHasEntry: Boolean(legacyParentOrgs?.get(cleaned)),
            })
          }
        }
        return parents
      }
      if (assignedIds.length > 0) {
        // Get organizations from cache/fetch for assigned IDs
        const matchingOrgs = await Promise.all(
          assignedIds.map(async (id) => {
            // First try to find the org in the current role's organizations to preserve all data
            const roleOrg = roles
              .flatMap((r) => r.organizations || [r.organization].filter(Boolean))
              .find((org) => cleanId(org.id) === id)

            if (roleOrg && roleOrg.description) {
              // If we have complete data from role, use it
              const orgCopy = { ...roleOrg }
              // Add parent information from cache or legacy VTO fallback
              const parents = resolveParents(orgCopy.id)
              orgCopy.parents = parents
              return orgCopy
            }

            // If role org doesn't have description or other needed data, fetch from API
            const fetchedOrg = await getOrganizationById(id, applicationId)
            if (fetchedOrg) {
              const orgCopy = { ...fetchedOrg }
              // Merge with role org data if available
              if (roleOrg) {
                if (roleOrg.displayName) orgCopy.displayName = roleOrg.displayName
                if (roleOrg.name) orgCopy.name = roleOrg.name
                if (roleOrg.classification)
                  orgCopy.classification = roleOrg.classification
              }
              // Add parent information from cache or legacy VTO fallback
              const parents = resolveParents(orgCopy.id)
              orgCopy.parents = parents
              return orgCopy
            }
            return null
          })
        )

        const validOrgs = matchingOrgs.filter(Boolean)
        summary.organizations.push(...validOrgs)

        // Set the role organization to the first valid organization if role.organization is null
        if (!roleOrganization && validOrgs.length > 0) {
          roleOrganization = validOrgs[0]
        }
      } else {
        // If role.organizations exists, enrich them if needed
        if (Array.isArray(role.organizations) && role.organizations.length > 0) {
          const orgsWithParents = await Promise.all(
            role.organizations.map(async (org) => {
              let orgCopy = { ...org }
              const parents = resolveParents(orgCopy.id)
              orgCopy.parents = parents
              return orgCopy
            })
          )
          summary.organizations.push(...orgsWithParents)
        } else if (role.organization) {
          let orgWithParents = { ...role.organization }

          // If missing description, fetch from API
          if (
            !role.organization.description &&
            role.organization.classification !== 'virtualTenant' &&
            role.organization.classification !== 'tenant'
          ) {
            const fetchedOrg = await getOrganizationById(
              role.organization.id,
              applicationId
            )
            if (fetchedOrg) {
              orgWithParents = { ...fetchedOrg, ...orgWithParents } // Merge fetched data with role data
            }
          }

          const parents = resolveParents(role.organization.id)
          orgWithParents.parents = parents
          summary.organizations.push(orgWithParents)
        }
      }

      // 5) Metadata from legacy
      mergeLegacyMetadata(summary, legacyUser, role?.organization?.id ?? null)
    } else {
      // Non-legacy path: enrich organizations if needed
      if (Array.isArray(role.organizations) && role.organizations.length > 0) {
        const orgsWithParents = await Promise.all(
          role.organizations.map(async (org) => {
            let orgCopy = { ...org }

            // If missing description for non-tenant orgs, fetch from API
            if (
              !org.description &&
              org.classification !== 'virtualTenant' &&
              org.classification !== 'tenant'
            ) {
              const fetchedOrg = await getOrganizationById(org.id, applicationId)
              if (fetchedOrg) {
                orgCopy = { ...fetchedOrg, ...orgCopy } // Merge fetched data with role data
              }
            }

            const parents = legacyParentOrgs?.get(cleanId(orgCopy.id)) || []
            orgCopy.parents = parents
            return orgCopy
          })
        )
        summary.organizations.push(...orgsWithParents)
      }

      // Add tenant if present with proper classification
      if (role.tenant) {
        summary.organizations.push({
          id: role.tenant.id,
          name: role.tenant.name,
          displayName: role.tenant.displayName,
          description: role.tenant.description || '',
          classification: 'tenant',
        })
      }
      // Fallback: enrich role.organization if needed
      if (
        role.organization &&
        (!Array.isArray(role.organizations) || role.organizations.length === 0)
      ) {
        let orgWithParents = { ...role.organization }

        // If missing description for non-tenant orgs, fetch from API
        if (
          !role.organization.description &&
          role.organization.classification !== 'virtualTenant' &&
          role.organization.classification !== 'tenant'
        ) {
          const fetchedOrg = await getOrganizationById(
            role.organization.id,
            applicationId
          )
          if (fetchedOrg) {
            orgWithParents = { ...fetchedOrg, ...orgWithParents } // Merge fetched data with role data
          }
        }

        const parents = legacyParentOrgs?.get(cleanId(role.organization.id)) || []
        orgWithParents.parents = parents
        summary.organizations.push(orgWithParents)
      }
    }

    // 6) Add exclusions for rules (restricted orgs)
    if (Array.isArray(role.rules)) {
      for (const ruleOrg of role.rules) {
        const exists = summary.exclusions.some(
          (excl) => excl.organization?.id === ruleOrg.id
        )
        if (!exists) {
          summary.exclusions.push({
            id: ruleOrg.id,
            organization: {
              ...ruleOrg,
              selected: true,
              parents: ruleOrg.parents ?? [],
              expanded: false,
              children: [],
            },
            applicationId,
          })
        }
      }
    }

    // 1) Roles (always record them) - moved after organization processing
    summary.roles.push({
      id: role.id,
      name: role.name,
      displayName: role.displayName,
      organization: roleOrganization,
      groups: Array.isArray(role.groups) ? role.groups : [],
    })

    // 2) Groups - extract from role.groups if present
    if (Array.isArray(role.groups) && role.groups.length > 0) {
      role.groups.forEach((group: any) => {
        const existsInSummary = summary.groups.some((g: any) => g.id === group.id)
        if (!existsInSummary) {
          summary.groups.push({
            id: group.id,
            name: group.name,
            displayName: group.displayName || group.name,
          })
        }
      })
    }
  }

  // 7) Exclusions from rules
  for (const rule of rules ?? []) {
    const appId: string | undefined = rule?.application?.id
    if (!appId) continue
    const summary = summaries[appId] ?? ensureSummary(appId)

    for (const organization of rule?.notAppliesWithinOrganization ?? []) {
      summary.exclusions.push({
        id: rule.id,
        organization: {
          ...organization,
          selected: true,
          parents: [],
          expanded: false,
          children: [],
        },
        applicationId: appId,
      })
    }
  }

  // 8) Final de-duplication (by id)
  Object.values(summaries).forEach((s) => {
    s.organizations = dedupeBy(s.organizations, (o: any) => o.id)
    s.groups = dedupeBy(s.groups, (g: any) => g.id)
    s.exclusions = dedupeBy(s.exclusions, (e: any) => e.id)
    s.roles = dedupeBy(s.roles, (r: any) => r.id)
  })

  return Object.values(summaries)
}
