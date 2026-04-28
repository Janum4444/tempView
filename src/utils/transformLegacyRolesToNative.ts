import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'

type RoleLike = { id: string; name: string; [k: string]: any }
type Id = string

const asArray = <T>(v: T | T[] | undefined | null): T[] =>
  Array.isArray(v) ? v : v ? [v] : []

const dedupe = <T>(arr: T[]) => Array.from(new Set(arr))

export const transformLegacyRolesToNative = async (
  user: any,
  application: any,
  parentOrgsCache = new Map()
) => {
  const organizationsStore = useOrganizationsStore()

  // detect special-case AHR application by client id
  const AHR_CLIENT_ID = (import.meta as any).env?.VITE_APP_AHR_CLIENT_ID
  const isAhrApplication = Boolean(
    application?.clientId && application.clientId === AHR_CLIENT_ID
  )

  // Helper to strip any "vtId:orgId" or similar composite keys you had before.
  const cleanId = (orgId: Id) =>
    typeof orgId === 'string' && orgId.includes(':') ? orgId.split(':')[1] : orgId

  // Helper function to get organization from cache or fetch if needed
  const getOrganizationById = async (userContextRoles: any, orgId: string) => {
    const cleanedId = cleanId(orgId)

    // First check if we have it in appOrganizations cache for this application
    const cachedOrg = organizationsStore.getAppOrganizationById(application.id, cleanedId)
    if (cachedOrg) {
      return cachedOrg
    }

    // Check in general organizations cache
    const generalOrg = organizationsStore.getOrganizationById(cleanedId)
    if (generalOrg) {
      // If parents are missing, try to fetch parent tree as a fallback
      if (!Array.isArray(generalOrg.parents) || generalOrg.parents.length === 0) {
        try {
          const parentTree = await organizationsStore.getOrganizationParentTree(
            userContextRoles,
            cleanedId
          )
          if (Array.isArray(parentTree) && parentTree.length > 0) {
            generalOrg.parents = parentTree
          }
        } catch (err) {
          // non-fatal, continue with what we have
          console.warn('Failed to fetch parent tree for org', cleanedId, err)
        }
      }
      return generalOrg
    }

    // If not cached, fetch and cache it
    try {
      const res = await organizationsStore.fetchOrganizationById(cleanedId)
      const org = res?.data?.organization
      if (org) {
        // If fetched org has no parents attach parent tree as a fallback
        if (!Array.isArray(org.parents) || org.parents.length === 0) {
          try {
            const parentTree = await organizationsStore.getOrganizationParentTree(
              userContextRoles,
              cleanedId
            )
            if (Array.isArray(parentTree) && parentTree.length > 0) {
              org.parents = parentTree
            }
          } catch (err) {
            console.warn('Failed to fetch parent tree for org', cleanedId, err)
          }
        }
        // Cache it in appOrganizations for this application
        const appOrgEntry = organizationsStore.appOrganizations.find(
          (app) => app.id === application.id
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
          organizationsStore.appOrganizations.push({
            id: application.id,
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

  const vtos = asArray(user.virtualTenantOrganizations)
  let rolesResult: any[] = []

  if (vtos.length > 0) {
    // Build roles per VTO
    for (const vto of vtos) {
      const vtoRoles = asArray<RoleLike>(vto.roles)
      const assignedOrgIds = dedupe(asArray<Id>(vto.organizations?.assigned).map(cleanId))
      const restrictedOrgIds = dedupe(
        asArray<Id>(vto.organizations?.restricted).map(cleanId)
      )

      // Fetch org objects for assigned + restricted (deduped)
      const uniqueOrgIds = dedupe([...assignedOrgIds, ...restrictedOrgIds])
      const orgById: Record<string, any> = {}

      // Get virtual tenant organization from parentOrgsCache
      const vtOrg = parentOrgsCache.get(vto.virtualTenantId) || []
      const virtualTenantParent = vtOrg.length > 0 ? vtOrg[0] : null

      await Promise.all(
        uniqueOrgIds.map(async (id) => {
          const org = await getOrganizationById(vtoRoles, id)
          if (org) {
            // Ensure classification is set properly for tenants
            if (
              org.classification === 'tenant' ||
              org.name?.toLowerCase().includes('tenant')
            ) {
              org.classification = 'tenant'
            }
            // Preserve description if available
            if (org.description) {
              org.description = org.description
            }
            // Determine parents: prefer explicit virtualTenantParent, then parentOrgsCache or fetched org.parents
            if (assignedOrgIds.includes(id)) {
              if (virtualTenantParent) {
                org.parents = [virtualTenantParent]
              } else {
                // try cache or existing org.parents
                const cachedParents =
                  parentOrgsCache.get(id) ||
                  (Array.isArray(org.parents) ? org.parents : [])
                if (cachedParents && cachedParents.length > 0) {
                  org.parents = cachedParents
                } else {
                  // Fallback: attach synthetic virtual-tenant parent using the VTO id so downstream
                  // code can detect the virtualTenant context even when parents are missing from the org
                  org.parents = [
                    {
                      id: vto.virtualTenantId,
                      name: '',
                      displayName: '',
                      classification: 'virtualTenant',
                    },
                  ]
                  console.debug(
                    '[transformLegacyRolesToNative] attached synthetic VT parent',
                    {
                      orgId: id,
                      virtualTenantId: vto.virtualTenantId,
                    }
                  )
                }
              }
            } else {
              // Non-assigned orgs: use cached parent data if available, otherwise keep any existing parents
              const parents =
                parentOrgsCache.get(id) || (Array.isArray(org.parents) ? org.parents : [])
              org.parents = parents
            }
            orgById[id] = org
          }
        })
      )

      const assignedOrgs = assignedOrgIds.map((id) => orgById[id]).filter(Boolean)
      const restrictedOrgs = restrictedOrgIds.map((id) => orgById[id]).filter(Boolean)
      const tenantOrgs = assignedOrgs.filter((o) => o.classification === 'tenant')
      const nonTenantOrgs = assignedOrgs.filter((o) => o.classification !== 'tenant')

      // Deduplicate roles by (id + name) within this VTO
      const seen = new Set<string>()
      const uniqueRoles = vtoRoles.filter((r) => {
        const key = `${r.id}::${r.name}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })

      // Build organizations for the role. For AHR we must NOT replace orgs with the virtualTenant object.
      // Instead ensure the virtualTenantParent is present in each organization's parents so downstream
      // metadata/role fetches that rely on parents/VT ids work correctly.
      const orgsForRole = nonTenantOrgs.map((o) => {
        const copy = { ...o }
        if (virtualTenantParent) {
          const existingParents = Array.isArray(copy.parents) ? [...copy.parents] : []
          // avoid duplicate parent entries
          if (!existingParents.find((p) => p.id === virtualTenantParent.id)) {
            existingParents.unshift(virtualTenantParent)
          }
          copy.parents = existingParents
        }
        return copy
      })

      rolesResult.push(
        ...uniqueRoles.map((role) => ({
          ...role,
          isLegacySymlink: false,
          converted: true,
          displayName: role.name,
          // Use the real organization objects; for AHR those objects now include the virtual tenant as a parent
          organizations: orgsForRole,
          tenants: isAhrApplication ? [] : tenantOrgs,
          rules: restrictedOrgs,
          applications: [application],
          virtualTenantId: vto.virtualTenantId,
        }))
      )
    }
  } else {
    // Fallback: no VTOs, use top-level roles and organizations
    // ...existing code for non-VTO shape...
  }

  return {
    roles: rolesResult,
  }
}
