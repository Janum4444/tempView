import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import {
  CREATE_USER_WITH_USER_CONTEXT,
  UPDATE_USER_WITH_USER_CONTEXT,
  CREATE_USER,
} from '@/graphql/mutations/users'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import { useAppStore } from './app'
import {
  DomainUserPayload,
  getUser,
  postUser,
  putUser,
} from '@/graphql/domain_api_requests'
import { useOrganizationsStore } from '@/store/organizations'
import OrganizationUtils from '@/utils/organizations'
import { ApplicationStep } from '@/common/types'

interface Application {
  id: string
  organizations: Organization[]
  roles: Role[]
  groups: { id: string; name: string }[]
  exclusions: { id: string; organization: Organization; applicationId: string }[]
  metadata: any
  status: number
  vtContextIds?: string[]
  currentStep?: number
}

interface Role {
  __typename: string
  id: string
  name: string
  displayName: string
  description: string
  isLegacyAppManaged: boolean
  isPermanentUserRole: boolean
  tenants: { id: string; name: string }[]
  groups: { id: string; name: string }[]
  organization: Organization
  organizations: Organization[]
  organizationName: string
  selected: boolean
}

interface Organization {
  id: string
  name: string
  displayName: string
  description: string
  classification: string
  selected: boolean
  parents: Organization[]
  expanded: boolean
  children: Organization[]
  childrenFetched: boolean
  hasSelectedDescendant: boolean
}

export const useUserCreationStore = defineStore('userCreation', {
  state: () => ({
    currentStep: ProfileStepperStep.START,
    currentApplication: '',
    newUserData: {} as any,
    applicationSummaryData: [] as any,
    activeUser: {} as any,
    originalUserData: [] as any,
    isEditing: false,
    inProgressUser: {
      profile: {} as any,
      password: {
        passwordMethod: 'invite',
        password: '',
        confirmPassword: '',
        requireChangeOnFirstLogin: false,
      } as any,
      applications: [] as Application[],
      metadata: {} as any,
    },
    applicationProgress: {} as Record<string, ApplicationStep[]>, // Track progress for each application
    legacySymLinkRoles: [] as any,
  }),
  getters: {
    getActiveUser: (state) => state.activeUser,
    getUserCreationExclusionOrganizations: (state) => (applicationId) => {
      const app = state.inProgressUser.applications.find(
        (app) => app.id === applicationId
      )
      return app?.exclusions || []
    },
    organizationsByClient: (state) => (app) => {
      // returns an array of clients with their org children that have been assigned
      const appSummary = state.applicationSummaryData.find(
        (app) => app.applicationId === app
      )
      if (!appSummary) return []

      const virtualTenantOrgs = appSummary.virtualTenantOrganizations.flatMap(
        (vto) => vto.organizations.assigned
      )
      const orgs = appSummary.organizations.flatMap((org) => org.assigned)

      const allOrgs = [...virtualTenantOrgs, ...orgs]
      const clientParents: { [key: string]: Array<any> } = {}
      // create an array with the setup clientId: // client parent id, orgs: [the orgs that have that client id]
      allOrgs.forEach((org) => {
        org.parents.forEach((parent) => {
          if (parent.classification === 'client') {
            if (!clientParents[parent.id]) {
              clientParents[parent.id] = []
            }
            clientParents[parent.id].push(org)
          }
        })
      })
      return clientParents
    },
    applicationsCompleted: (state) => {
      // if applications.length === 0 return true
      if (state.inProgressUser.applications.length === 0) return true
      // Only consider apps that are actually in scope (status !== 0)
      const inScope = state.inProgressUser.applications.filter((a) => a.status !== 0)
      // If nothing is in scope, treat as incomplete so the button stays disabled
      return inScope.length > 0 && inScope.every((app) => app.status === 2)
    },

    getOriginalUserData: (state) => state.originalUserData,
    getOriginalUserDataById: (state) => (appid) => {
      const appSummary = state.originalUserData.find((app) => app.applicationId === appid)
      return appSummary ? appSummary : null
    },
    getInProgressApplicationById: (state) => (appId: string) => {
      return state.inProgressUser.applications.find((app) => app.id === appId)
    },
    getInProgressUserProfile: (state) => {
      return state.inProgressUser.profile
    },
    getInProgressUserPassword: (state) => {
      return state.inProgressUser.password
    },
    allOrganizationsHaveRolesSelected:
      (state) => (appId: string, isEvolution: boolean, mode?: string) => {
        const app = state.inProgressUser.applications.find((a) => a.id === appId)
        if (!app) return false

        const roles = Array.isArray(app.roles) ? app.roles : []
        const orgs = Array.isArray(app.organizations) ? app.organizations : []
        const groups = Array.isArray(app.groups) ? app.groups : []

        // In modify mode, also check if new organizations/groups have roles
        if (mode === 'modify') {
          const originalApp = state.originalUserData?.find((a) => a.id === appId)
          const originalOrgIds = new Set(
            (originalApp?.organizations || []).map((o) => o.id)
          )
          const originalGroupIds = new Set((originalApp?.groups || []).map((g) => g.id))

          // Check for newly added organizations
          const newOrgs = orgs.filter((org) => !originalOrgIds.has(org.id))

          // Check for newly added groups
          const newGroups = groups.filter((group) => !originalGroupIds.has(group.id))

          // All new orgs and groups must have at least one role
          const allItemsToCheck = [...newOrgs, ...newGroups]
          if (allItemsToCheck.length > 0) {
            for (const item of allItemsToCheck) {
              const hasRole = roles.some((role: any) => {
                if (role.groups && role.groups.length > 0) {
                  // For groups - check groups array using includes
                  return (
                    Array.isArray(role?.groups) &&
                    role.groups.some((g: any) => g?.id && g.id.includes(item.id))
                  )
                } else {
                  // For organizations - check both organization and organizations array using includes
                  return (
                    (role?.organization?.id && role.organization.id.includes(item.id)) ||
                    (Array.isArray(role?.organizations) &&
                      role.organizations.some(
                        (o: any) => o?.id && o.id.includes(item.id)
                      ))
                  )
                }
              })
              if (!hasRole) return false
            }
          }
        }

        // No orgs or groups selected → nothing to satisfy
        if (orgs.length === 0 && groups.length === 0) return true

        let hasValidAssignments = false

        // Check if application has groups - ensure at least one role covers each group
        if (groups.length > 0) {
          const groupsHaveRoles = groups.every((group: any) => {
            return roles.some((role: any) => {
              return (
                Array.isArray(role?.groups) &&
                role.groups.some((g: any) => g?.id && g.id.includes(group.id))
              )
            })
          })

          if (groupsHaveRoles) {
            hasValidAssignments = true
          }
        }

        // Check if application has organizations - ensure at least one role covers each org
        if (orgs.length > 0) {
          // Handles composite ids like "orgId:vtId"
          const idMatches = (a?: string, b?: string) =>
            !!a && !!b && (a === b || a.includes(b) || b.includes(a))

          const orgsHaveRoles = orgs.every((org: any) => {
            const parents = Array.isArray(org?.parents) ? org.parents : []

            const vtParent = parents.find(
              (p: any) =>
                p?.classification === 'virtualTenant' || p?.classification === 'region'
            )
            const tenantParent = parents.find((p: any) => p?.classification === 'tenant')

            const vtParentId = vtParent?.id
            const tenantParentId = tenantParent?.id

            // If the org is itself a tenant/VT/region, allow matching by its own id too
            const tenantScopeId =
              vtParentId ||
              tenantParentId ||
              (['tenant', 'virtualTenant', 'region'].includes(org?.classification)
                ? org?.id
                : undefined)

            return roles.some((role: any) => {
              // A "global" role (no orgs/tenants/groups specified) satisfies any org
              const isGlobal =
                !role?.organization &&
                (!Array.isArray(role?.organizations) ||
                  role.organizations.length === 0) &&
                (!Array.isArray(role?.tenants) || role.tenants.length === 0) &&
                (!Array.isArray(role?.groups) || role.groups.length === 0)

              if (isGlobal) return true

              const rOrgId = role?.organization?.id

              // 1) direct org match using includes
              const direct = rOrgId && rOrgId.includes(org?.id)

              // 2) Evolution: VT/Region parent covers children
              const vtCovers = Boolean(
                isEvolution && vtParentId && idMatches(rOrgId, vtParentId)
              )

              // 3) role.organizations includes this org using includes
              const inOrgsArr =
                Array.isArray(role?.organizations) &&
                role.organizations.some((o: any) => o?.id && o.id.includes(org?.id))

              // 4) role.tenants includes the tenant/VT scope for this org
              const inTenantsArr =
                Array.isArray(role?.tenants) &&
                !!tenantScopeId &&
                role.tenants.some((t: any) => idMatches(t?.id, tenantScopeId))

              // 5) role.groups includes this org (if your data uses groups as org-scoped)
              const inGroupsArr =
                Array.isArray(role?.groups) &&
                role.groups.some((g: any) => idMatches(g?.id, org?.id))

              return direct || vtCovers || inOrgsArr || inTenantsArr || inGroupsArr
            })
          })

          if (orgsHaveRoles) {
            hasValidAssignments = true
          }
        }

        return hasValidAssignments
      },
    getSelectedGroups: (state) => (appId: string) => {
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      return app?.groups || []
    },
    getSelectedOrganizations: (state) => (appId: string) => {
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      return app?.organizations || []
    },
    getSelectedOrganizationIds: (state) => (appId: string) => {
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      return app ? app.organizations?.map((org) => org.id) || [] : []
    },
    getApplicationMetaDataById: (state) => (appId: string) => {
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      return app ? app.metadata : {}
    },
    getOrganizationsSortedByVirtualTenantIds: (state) => (appId: string) => {
      // we need to get all organizations and check the parents if the parents have a virtualTenantId we need to group organizations by that creating new objects that have virtualTenantId as one property and then organizations as another property
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      if (!app) return []

      const virtualTenantGroups = app.organizations.reduce(
        (acc, org) => {
          const virtualTenantId = org.parents?.find(
            (parent) =>
              parent.classification === 'virtualTenant' ||
              parent.classification === 'region'
          )?.id

          if (virtualTenantId) {
            if (!acc[virtualTenantId]) {
              acc[virtualTenantId] = {
                virtualTenantId,
                displayName:
                  org.parents.find((p) => p.id === virtualTenantId)?.displayName ||
                  virtualTenantId,
                organizations: [],
              }
            }
            acc[virtualTenantId].organizations.push(org)
          }
          return acc
        },
        {} as Record<
          string,
          { virtualTenantId: string; displayName: string; organizations: any[] }
        >
      )

      return Object.values(virtualTenantGroups)
    },
    getOrganizationsSortedByClientId: (state) => (appId: string) => {
      // this should be the same as virtual tenant except classification = client

      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      if (!app) return []

      const clientGroups = app.organizations.reduce(
        (acc, org) => {
          const clientId = org.parents.find(
            (parent) => parent.classification === 'client'
          )?.id

          if (clientId) {
            if (!acc[clientId]) {
              acc[clientId] = {
                clientId,
                organizations: [],
              }
            }
            acc[clientId].organizations.push(org)
          }
          return acc
        },
        {} as Record<string, { clientId: string; organizations: any[] }>
      )

      return Object.values(clientGroups)
    },
    getInProgressUserApplications: (state) => state.inProgressUser.applications,
    getVirtualTenantOrganizationsByAppId: (state) => (appId: string) => {
      const app = state.inProgressUser.applications.find((app) => app.id === appId)
      const virtualTenantOrgs = []
      // if organization.classification === virtualTenant push to array if one if it's parents has classification virtualTenant PUSH PARENT to array
      app?.organizations.forEach((org) => {
        if (org?.classification === 'virtualTenant') {
          virtualTenantOrgs.push(org)
        } else {
          const parent = org?.parents?.find(
            (parent) => parent?.classification === 'virtualTenant'
          )
          if (parent) {
            virtualTenantOrgs.push(parent)
          }
        }
      })
      return virtualTenantOrgs
    },
    isRoleSelected:
      (state) =>
      (appId: string, roleId: string, organizationId?: string): boolean => {
        const app = state.inProgressUser.applications.find((app) => app.id === appId)
        if (!app || !Array.isArray(app.roles)) return false

        return app.roles.some((role: any) => {
          if (organizationId) {
            // role may have either a single organization or an organizations array
            if (Array.isArray(role.organizations)) {
              return (
                role.id === roleId &&
                role.organizations.some((org: any) => org?.id === organizationId)
              )
            }
            return role.id === roleId && role.organization?.id === organizationId
          }
          return role.id === roleId
        })
      },
    getApplicationProgress:
      (state) =>
      (applicationId: string): ApplicationStep[] => {
        return state.applicationProgress[applicationId] || []
      },
    getApplicationCurrentStep:
      (state) =>
      (applicationId: string): number | undefined => {
        const app = state.inProgressUser.applications.find(
          (app) => app.id === applicationId
        )
        return app?.currentStep ? app.currentStep : 0
      },
    multiGroupRole: (state) => (groupId: string) => {
      const rolesWithGroup = state.inProgressUser.applications.flatMap((app) =>
        (app.roles || []).filter(
          (role) =>
            Array.isArray(role.groups) && role.groups.some((g) => g.id === groupId)
        )
      )
      // if rolesWithgroup role.groups.length > 1 then we need to return that group in the roles list back
      return rolesWithGroup.filter(
        (role) => Array.isArray(role.groups) && role.groups.length > 1
      )
    },
    isUserEditing: (state) => state.isEditing,
    doAnyApplicationsHaveActiveCurrentStep: (state) => {
      // has a step and step isn't last step for that application in applicationProgress
      const anyAppInProgress = state.inProgressUser.applications.some((app) => {
        const steps = state.applicationProgress[app.id] || []
        if (steps.length === 0) return false
        const currentStep = app.currentStep ?? 0
        const lastStep = steps.length - 1
        return currentStep < lastStep
      })
      return anyAppInProgress
    },
    areAllApplicationsCompleted: (state) => {
      const allCompleted = state.inProgressUser.applications.every((app) => {
        // not less than 2 which is "selected and complete"
        return app.status >= 2
      })
      return allCompleted
    },
  },
  actions: {
    createUserData(section: string, data: any) {
      if (section === 'passwordData') {
        this.inProgressUser['password'] = data
      }
    },
    async saveUserData(
      userContextRoleIds: string[],
      tenantId: string,
      roleIds: string[],
      legacyApplicationRoleInputs: any[],
      rules: any[]
    ) {},
    generateUsername(username: string) {
      try {
        return fetchRequest(queries.NEXT_AVAILABLE_USERNAME, {
          username: username,
        })
          .then((response) => {
            return response?.data?.nextAvailableUsername
          })
          .catch((error) => {
            console.error('Error generating username:', error)
            throw error
          })
      } catch (e) {
        useAppStore().addError(e)
      }
    },
    setActiveUser(user: any) {
      this.activeUser = user
      this.inProgressUser.profile = user
    },
    createApplicationSummaryObject(appId: string) {
      // make sure it doesn't already exist and then push if it doesn't

      if (!this.inProgressUser['applications'].some((item) => item.id === appId)) {
        this.inProgressUser['applications'].unshift({ id: appId })
      }
    },
    removeApplicationSummaryObject(appId: string) {
      this.inProgressUser['applications'] = this.inProgressUser['applications'].filter(
        (item) => item.id !== appId
      )
    },
    resetForm(full?: boolean) {
      this.applicationSummaryData = []
      this.currentStep = ProfileStepperStep.START
      this.applicationProgress = {}
      if (full) {
        this.newUserData = {}
        this.activeUser = {}
        this.inProgressUser = {
          profile: {},
          password: {
            passwordMethod: 'invite',
            password: '',
            confirmPassword: '',
            requireChangeOnFirstLogin: false,
          },
          applications: [],
        }
      }
      if (this.isEditing) {
        this.originalUserData = null
        this.isEditing = false
      }
    },
    setApplicationStatus(applicationId: string, status: 0 | 1 | 2 | 3) {
      const index = this.inProgressUser.applications.findIndex(
        (item) => item.id === applicationId
      )
      if (index !== -1) {
        this.inProgressUser.applications[index].status = status
      }
    },
    setOriginalUserData(data: any) {
      this.isEditing = true
      this.originalUserData = JSON.parse(JSON.stringify(data))
      this.inProgressUser.applications = JSON.parse(JSON.stringify(data)) // Deep copy to avoid reference issues
    },
    async updateUserWithUserContext(
      userContextRoleIds: string[],
      userId: string,
      tenantId: string,
      modernApps: any[],
      classicApps: any[]
    ) {
      const originalUserData = this.getOriginalUserData
      const updatedUserData = this.getInProgressUserApplications
      const { email, firstName, lastName, username } = this.getActiveUser

      const { modern, legacy } = this.diffUserApplications(
        originalUserData,
        updatedUserData,
        modernApps,
        classicApps,
        tenantId
      )

      // merge modern + legacy exclusions
      const rulesToAddAll = [
        ...(modern.exclusionsToAdd || []),
        ...(legacy.exclusionsToAdd || []),
      ]
      // Only use modern exclusions for rulesToRemove
      const rulesToRemoveAll = [
        ...(modern.exclusionsToRemove || []),
        // ...(legacy.exclusionsToRemove || []), // <-- REMOVE THIS LINE
      ]
      let legacyRoleIdsToRemove = []
      legacy.rolesToRemove.forEach((role) => {
        const applicationId = role.applicationId
        const virtualTenantId = role.tenantId
        const symLinkRole = this.legacySymLinkRoles.find((r) => {
          return (
            r.organizations.some((o) => o.id === virtualTenantId) &&
            r.applications.some((a) => a.id === applicationId)
          )
        })
        legacyRoleIdsToRemove = [...legacyRoleIdsToRemove, symLinkRole?.id]
        // remove this symLinkRole from symLinkRoles so we don't try to remove it again
        this.legacySymLinkRoles = this.legacySymLinkRoles.filter(
          (r) => r.id !== symLinkRole?.id
        )
      })
      // we need to get all the legacy.rolesToRemove, for each we need to pick a role in legacySymLinkRoles that has this application id in applications and this virtualTenantId in organizations doesn't matter which one and return THAT id to be used in legacyRolesToRemove
      // we can do this by mapping over legacy.rolesToRemove and for each roleId we find a matching role in legacySymLinkRoles that has that roleId and then we get the application id and the virtualTenantId from that role and return an object with applicationId and virtualTenantId
      // finally we need to return an array of these objects

      return await fetchRequest(UPDATE_USER_WITH_USER_CONTEXT, {
        userContextRoleIds,
        userId,
        input: { email, firstName, lastName, username, tenantId },

        rolesToAdd: (modern.rolesToAdd || []).map((r: any) => r.id).filter(Boolean),
        rolesToRemove: (modern.rolesToRemove || []).map((r: any) => r.id).filter(Boolean),

        rulesToAdd: rulesToAddAll.map((e: any) => ({
          applicationId: e?.applicationId,
          notAppliesWithinOrganization: e?.organization?.id ?? e?.id,
        })),
        rulesToRemove: rulesToRemoveAll.map((e: any) => e?.id).filter(Boolean),

        legacyAppRolesToAdd: Array.from(
          new Map(
            (legacy.rolesToAdd || []).map((x: any) => [
              `${x.applicationId}:${x.tenantId}`,
              { applicationId: x.applicationId, tenantId: x.tenantId },
            ])
          ).values()
        ),
        legacyAppRolesToRemove: legacyRoleIdsToRemove,
      })
    },

    addAssignment(
      type: 'organizations' | 'groups' | 'roles',
      applicationId: string,
      item: any
    ) {
      const app = this.getInProgressApplicationById(applicationId)
      // check to see if the item already exists by id in the array
      // if role we need to check if id and organization id match
      if (app) {
        const selectedArray = app[type]
        if (selectedArray) {
          if (
            !selectedArray?.some((existingItem) => {
              if (type === 'roles') {
                return (
                  existingItem.id === item.id &&
                  existingItem.organization?.id === item.organization?.id
                )
              }
              return existingItem.id === item.id
            })
          ) {
            selectedArray.push(item)
          }
        } else {
          app[type] = [item]
        }
      }
      // update the application to the current step based on type on applicationProgress steps
      // if type is group or organization set app.currentStep to whatever "organization" step is in applicationProgress[applicationId]
      const steps = this.applicationProgress[applicationId] || []
      let stepName = type
      if (type === 'groups') {
        stepName = 'organizations'
      }
      this.setApplicationCurrentStep(
        applicationId,
        steps.findIndex((s) => s.name === stepName)
      )
    },
    removeAssignment(
      type: 'organizations' | 'groups' | 'roles',
      applicationId: string,
      itemId: string,
      organizationId?: string
    ) {
      const idHits = (a?: string, b?: string) => {
        if (!a || !b) return false
        return a === b || a.includes(b) || b.includes(a) // supports "orgId:vtId"
      }

      const app = this.getInProgressApplicationById(applicationId)
      if (!app) return

      const selectedArray = app[type] || []

      // --- ROLE REMOVAL (scoped) ------------------------------------------------
      if (type === 'roles' && organizationId) {
        app.roles = (selectedArray as any[]).reduce((acc: any[], role: any) => {
          if (role.id !== itemId) {
            acc.push(role)
            return acc
          }

          // 1) role bound to a single org
          const boundSingle =
            role?.organization?.id && idHits(role.organization.id, organizationId)
          if (boundSingle) {
            // drop entire role instance
            return acc
          }

          // 2) role bound to multiple orgs
          if (Array.isArray(role?.organizations) && role.organizations.length > 0) {
            const kept = role.organizations.filter(
              (o: any) => !idHits(o?.id, organizationId)
            )
            if (kept.length === 0) {
              // no orgs left → drop role
              return acc
            }
            acc.push({ ...role, organizations: kept })
            return acc
          }

          // 3) not org-scoped (tenants/groups/etc) or didn’t match → keep
          acc.push(role)
          return acc
        }, [])
        return
      }

      // --- GENERIC REMOVAL (orgs/groups or roles without org scope) -------------
      if (type === 'roles') {
        app.roles = (selectedArray as any[]).filter(
          (item: any) => item.id.toLowerCase() !== itemId.toLowerCase()
        )
        return
      }

      // --- ORGANIZATION REMOVAL + CASCADE --------------------------------------
      if (type === 'organizations') {
        // 1) remove the org itself
        app.organizations = (selectedArray as any[]).filter(
          (item: any) => !idHits(item.id, itemId)
        )

        // 2) prune exclusions that live under (or equal) the removed org
        if (Array.isArray(app.exclusions) && app.exclusions.length > 0) {
          // normalize to the underlying org object
          const unwrap = (e: any) => e?.organization ?? e

          // descendant check with your tree (kept as is, just called with normalized ids)
          const organizationsStore = useOrganizationsStore()
          const tree = organizationsStore.exclusionsOrganizationalTree || []
          function isDescendant(
            orgId: string,
            exclusionId: string,
            nodes: any[]
          ): boolean {
            for (const n of nodes) {
              if (n.id === orgId) {
                if (Array.isArray(n.children) && n.children.length) {
                  if (
                    n.children.some(
                      (c: any) =>
                        c.id === exclusionId ||
                        isDescendant(c.id, exclusionId, n.children)
                    )
                  ) {
                    return true
                  }
                }
              } else if (Array.isArray(n.children) && n.children.length) {
                if (isDescendant(orgId, exclusionId, n.children)) return true
              }
            }
            return false
          }

          const removedId = itemId
          const revisedExclusions = (app.exclusions || []).filter((ex: any) => {
            const exOrg = unwrap(ex)
            if (!exOrg) return false // malformed → drop
            const exId = exOrg.id
            if (idHits(exId, removedId)) return false // same org → drop
            // if any parent matches removedId, drop
            if ((exOrg.parents || []).some((p: any) => idHits(p?.id, removedId)))
              return false
            // if descendant of removedId in the tree, drop
            if (isDescendant(removedId, exId, tree)) return false
            return true
          })

          this.updateItem('exclusions', applicationId, revisedExclusions)
        }

        // 3) remove/trim roles scoped to the removed org
        if (Array.isArray(app.roles) && app.roles.length > 0) {
          const removedId = itemId

          app.roles = app.roles.reduce((acc: any[], role: any) => {
            // single-org role
            if (role?.organization?.id && idHits(role.organization.id, removedId)) {
              // drop the role
              return acc
            }
            // multi-org role
            if (Array.isArray(role?.organizations) && role.organizations.length > 0) {
              const kept = role.organizations.filter(
                (o: any) => !idHits(o?.id, removedId)
              )
              if (kept.length === 0) {
                // nothing left → drop role
                return acc
              }
              acc.push({ ...role, organizations: kept })
              return acc
            }
            // not org-scoped or no match → keep
            acc.push(role)
            return acc
          }, [])
        }

        return
      }

      // --- GROUP REMOVAL + CASCADE --------------------------------------
      if (type === 'groups') {
        // 1) remove the group itself
        app.groups = (selectedArray as any[]).filter((item: any) => item.id !== itemId)

        // 2) remove/trim roles scoped to the removed group
        if (Array.isArray(app.roles) && app.roles.length > 0) {
          const removedId = itemId

          app.roles = app.roles.filter((role: any) => {
            // Check if role is bound to the removed group
            if (Array.isArray(role?.groups) && role.groups.length > 0) {
              const hasRemovedGroup = role.groups.some((g: any) => g.id === itemId)
              if (hasRemovedGroup) {
                // remove all the groups in role.groups from app.groups
                app.groups = app.groups.filter(
                  (g: any) => !role.groups.some((rg: any) => rg.id === g.id)
                )
              }
              return !hasRemovedGroup
            }
          })
        }
        return
      }
    },

    removeRolesByVirtualTenant(applicationId: string, roleId: string, orgId: string) {
      const vtOfId = (id?: string) => {
        if (!id) return undefined
        const parts = id.split(':')
        return parts.length > 1 ? parts[1] : id
      }
      const idHits = (a?: string, b?: string) =>
        !!a && !!b && (a === b || a.includes(b) || b.includes(a))
      const app = this.getInProgressApplicationById(applicationId)
      if (!app) return

      const vtId = vtOfId(orgId)

      app.roles = (app.roles || []).filter((r: any) => {
        // only consider the same role id
        if (r?.id !== roleId) return true

        const ro = r?.organization
        const roId = ro?.id
        if (!roId) return true

        // exact/composite match? remove
        if (idHits(roId, orgId)) return false

        // VT/Region directly on the role? compare VT parts
        const roIsVT = ['virtualTenant', 'region'].includes(ro?.classification)
        if (roIsVT && vtId && vtOfId(roId) === vtId) return false

        // child org: remove if any parent matches VT
        const hasVtParent = vtId
          ? (ro?.parents || []).some((p: any) => idHits(vtOfId(p?.id), vtId))
          : false
        if (hasVtParent) return false

        return true
      })
    },

    updateItem(type: 'exclusions' | 'metadata', applicationId: string, item: any) {
      const app = this.getInProgressApplicationById(applicationId)
      if (app) {
        app[type] = item
      }
    },
    setMetadata(applicationId: string, virtualTenantId: string, metadata: any[]) {
      const app = this.getInProgressApplicationById(applicationId)
      if (app) {
        // Ensure metadata is an array
        if (!Array.isArray(app.metadata)) {
          app.metadata = []
        }

        // Remove existing metadata for this virtual tenant
        app.metadata = app.metadata.filter(
          (m: any) => m.virtualTenantId !== virtualTenantId
        )

        // Add new metadata for this virtual tenant
        if (Array.isArray(metadata)) {
          app.metadata.push(...metadata)
        }
      }
    },
    async saveAsureIDUserInformation(
      modernApps: any,
      classicApps: any,
      tenantId: string,
      userContextRoleIds: string[]
    ) {
      // check and make sure the username we gave them is not already taken
      const usernameValid = await this.generateUsername(
        this.inProgressUser.profile.username
      )
      const sanitizedPhoneNumber = this.inProgressUser?.profile?.phoneNumber?.replace(
        /\D/g,
        ''
      )
      const normalizedPhoneNumber = sanitizedPhoneNumber ? `+${sanitizedPhoneNumber}` : ''
      // if password method === 'manual' we need to add password and isTemporaryPassword = requireChangeOnFirstLogin
      const password = {
        forcePasswordChange: this.inProgressUser.password.requireChangeOnFirstLogin,
        isTemporaryPassword: this.inProgressUser.password.passwordMethod === 'manual',
        password: this.inProgressUser.password.password,
      }

      let input = {
        firstName: this.inProgressUser.profile.firstName,
        lastName: this.inProgressUser.profile.lastName,
        email: this.inProgressUser.profile.email,
        tenantId: tenantId,
        username: usernameValid,
        mobileNumber: normalizedPhoneNumber,
      }
      if (this.inProgressUser.password.passwordMethod === 'manual') {
        input = { ...input, ...password }
      }

      const roleIds = modernApps.flatMap((app) => app.roles.map((role) => role.id))
      const legacyApplicationRoleInputs = classicApps.flatMap((app) => {
        const hierarchyMap = OrganizationUtils.buildHierarchyMap(app.organizations)

        const resolveVirtualTenantForRole = (roleItem: any) => {
          // helper: prefer composite "tenant:vt" extraction, then OrganizationUtils.extractTenantId
          const extract = (id?: string) => {
            if (!id) return undefined
            if (typeof id === 'string' && id.includes(':')) {
              const parts = id.split(':')
              return parts.length > 1 ? parts[1] : undefined
            }
            return OrganizationUtils.extractTenantId(id)
          }

          // Quick path: if role.organization is present and contains a composite id, use its second half.
          const rawOrgId =
            roleItem?.organization &&
            (typeof roleItem.organization === 'string'
              ? roleItem.organization
              : roleItem.organization.id)
          if (typeof rawOrgId === 'string' && rawOrgId.includes(':')) {
            return rawOrgId.split(':')[1]
          }

          // Fallback logic: existing robust checks (classification, parents, matching to app.organizations, role.organizations)
          const vtFromOrg = (org: any) => {
            if (!org) return null
            if (typeof org === 'string') {
              const fromComposite = extract(org)
              return fromComposite || null
            }
            if (org.id && typeof org.id === 'string' && org.id.includes(':')) {
              const fromComposite = extract(org.id)
              if (fromComposite) return fromComposite
            }
            if (OrganizationUtils.isVirtualTenantOrRegion(org)) return extract(org.id)
            if (Array.isArray(org.parents)) {
              const p = org.parents.find(
                (pp: any) =>
                  pp?.classification === 'virtualTenant' ||
                  pp?.classification === 'region'
              )
              if (p?.id) return extract(p.id)
            }
            if (org.id) {
              const info = hierarchyMap.get(org.id)
              if (info?.virtualTenantId) return info.virtualTenantId
            }
            return null
          }

          // 1) role.organization direct check
          const rOrg = roleItem?.organization
          const vt1 = vtFromOrg(rOrg)
          if (vt1) return vt1

          // 2) try to match role.organization against the app's selected orgs
          if (rOrg && Array.isArray(app.organizations)) {
            const matched = app.organizations.find((o: any) => {
              if (!o || !rOrg) return false
              const rId = typeof rOrg === 'string' ? rOrg : rOrg.id
              if (rId && o.id) {
                if (rId === o.id || rId.includes(o.id) || o.id.includes(rId)) return true
              }
              if (o.name && rOrg?.name && rOrg.name.includes(o.name)) return true
              return false
            })
            const vt2 = vtFromOrg(matched)
            if (vt2) return vt2
          }

          // 3) role.organizations array fallback
          if (Array.isArray(roleItem?.organizations) && roleItem.organizations.length) {
            for (const o of roleItem.organizations) {
              const vt = vtFromOrg(o)
              if (vt) return vt
              if (Array.isArray(app.organizations)) {
                const aoId = typeof o === 'string' ? o : o.id
                const matched = app.organizations.find(
                  (ao: any) =>
                    aoId && ao.id && (aoId.includes(ao.id) || ao.id.includes(aoId))
                )
                const vt3 = vtFromOrg(matched)
                if (vt3) return vt3
              }
            }
          }

          // 4) use saved context VTs (if any)
          if (Array.isArray(app.vtContextIds) && app.vtContextIds.length > 0) {
            return app.vtContextIds[0]
          }

          return null
        }

        return app.roles.map((role) => {
          const vtId = resolveVirtualTenantForRole(role)
          return {
            applicationId: app.id,
            tenantId: vtId ?? tenantId,
          }
        })
      })
      const rules = modernApps.flatMap((app) => {
        return app?.exclusions?.length > 0
          ? app.exclusions.map((rule) => ({
              applicationId: rule.applicationId,
              notAppliesWithinOrganization: rule.organization.id,
            }))
          : []
      })
      return await fetchRequest(CREATE_USER_WITH_USER_CONTEXT, {
        userContextRoleIds: userContextRoleIds,
        input: input,
        roleIds: roleIds,
        legacyApplicationRoleInputs: legacyApplicationRoleInputs,
        rules: rules,
      })
    },
    async saveLegacyUserInformation(
      classicApps: Array<{ id: string; clientId: string }>,
      asureIdUser: { id: string; firstName?: string; lastName?: string; email?: string },
      tenantId: string,
      mode: 'create' | 'modify'
    ): Promise<PromiseSettledResult<{ success: boolean; applicationId: string; error?: string }>[]> {
      type RoleOut = { id: string; name: string }
      type VtOrgBucket = {
        virtualTenantId: string
        organizations: { assigned: string[]; restricted: string[] }
      }
      type VtBody = VtOrgBucket & {
        roles?: RoleOut[]
        metadata?: Record<string, unknown>
      }
      const originalUserData = this.getOriginalUserData
      const updatedUserData = this.getInProgressUserApplications
      const { legacy } = this.diffUserApplications(
        originalUserData,
        updatedUserData,
        null,
        classicApps,
        tenantId
      )
      if (
        legacy.rolesToAdd.length === 0 &&
        legacy.rolesToRemove.length === 0 &&
        legacy.exclusionsToAdd.length === 0 &&
        legacy.exclusionsToRemove.length === 0
      ) {
        // nothing to do
        return []
      }
      // else if there is a change we need to get all of the applicationIds on those changes and filter the classicApps to only the ones that have changes
      const changedAppIds = new Set<string>()
      for (const r of [...legacy.rolesToAdd, ...legacy.rolesToRemove]) {
        if (r.applicationId) changedAppIds.add(r.applicationId)
      }
      for (const e of [...legacy.exclusionsToAdd, ...legacy.exclusionsToRemove]) {
        if (e.applicationId) changedAppIds.add(e.applicationId)
      }
      const appsToUpdate = classicApps.filter((app) => changedAppIds.has(app.id))
      if (appsToUpdate.length === 0) return []
      const normalizeOrgId = (id?: string) => (id ? id.split(':')[0] : id)
      const normalizeVtId = (id?: string) => {
        if (!id) return id as any
        const parts = id.split(':')
        return parts.length > 1 ? parts[1] : id
      }
      const unwrapExclusion = (e: any) => e?.organization ?? e
      const isVtOrRegion = (x?: any) =>
        x?.classification === 'virtualTenant' || x?.classification === 'region'
      const addVt = (set: Set<string>, raw?: string) => {
        const v = normalizeVtId(raw)
        if (v && v !== tenantId) set.add(v) // never add tenantId
      }

      const postResults = await Promise.allSettled(
        appsToUpdate.map(async (classicApp) => {
          const appSummary = this.getInProgressApplicationById(classicApp.id) as any
          if (!appSummary) return { success: false, applicationId: classicApp.clientId }

          const selectedOrgs: any[] = Array.isArray(appSummary.organizations)
            ? appSummary.organizations
            : []
          const exclusionsRaw: any[] = Array.isArray(appSummary.exclusions)
            ? appSummary.exclusions
            : []
          const exclusions: any[] = exclusionsRaw.map(unwrapExclusion).filter(Boolean)
          const selectedRoles: any[] = Array.isArray(appSummary.roles)
            ? appSummary.roles
            : []
          const metadataArr: any[] = Array.isArray(appSummary.metadata)
            ? appSummary.metadata
            : []

          const findSelectedOrgById = (id?: string) =>
            selectedOrgs.find((o) => normalizeOrgId(o?.id) === normalizeOrgId(id))

          // ---- Build VT context (do NOT add tenant ids) --------------------------
          const vtContextIds = new Set<string>()

          for (const org of selectedOrgs) {
            if (isVtOrRegion(org)) addVt(vtContextIds, org.id)
            for (const p of org?.parents ?? []) {
              if (isVtOrRegion(p)) addVt(vtContextIds, p.id)
            }
          }

          for (const r of selectedRoles) {
            const ro = r?.organization
            if (!ro) continue
            if (isVtOrRegion(ro)) addVt(vtContextIds, ro.id)
            for (const p of ro?.parents ?? []) {
              if (isVtOrRegion(p)) addVt(vtContextIds, p.id)
            }
          }

          for (const ex of exclusions) {
            if (isVtOrRegion(ex)) addVt(vtContextIds, ex.id)
            for (const p of ex?.parents ?? []) {
              if (isVtOrRegion(p)) addVt(vtContextIds, p.id)
            }
          }

          // If you saved vtContextIds when deselecting, merge them (still filter tenant)
          const rememberedVts: string[] | undefined = appSummary.vtContextIds
          if (Array.isArray(rememberedVts)) {
            for (const v of rememberedVts)
              if (v && v !== tenantId) vtContextIds.add(normalizeVtId(v)!)
          }

          // ---- VT resolvers (safe because vtContextIds never has tenant) ----------
          const vtOf = (o: any): string | undefined => {
            if (!o) return undefined
            if (isVtOrRegion(o)) return normalizeVtId(o.id)
            const withParents = o?.parents?.length ? o : findSelectedOrgById(o?.id)
            const pClass = (withParents?.parents ?? []).find(isVtOrRegion)
            if (pClass?.id) return normalizeVtId(pClass.id)
            const pCtx = (withParents?.parents ?? []).find((p: any) =>
              vtContextIds.has(normalizeVtId(p.id)!)
            )
            if (pCtx?.id) return normalizeVtId(pCtx.id)
            if (vtContextIds.size === 1) return Array.from(vtContextIds)[0]
            return undefined
          }

          // When a role references multiple orgs, associate it to any VT that any of those orgs belongs to
          const vtIdsForRole = (r: any): Set<string> => {
            const out = new Set<string>()
            const single = vtOf(r?.organization)
            if (single) out.add(single)
            if (Array.isArray(r?.organizations)) {
              for (const o of r.organizations) {
                const v = vtOf(o)
                if (v) out.add(v)
              }
            }
            return out
          }

          // ---- Top-level (no VT) org buckets -------------------------------------
          const isTopLevel = (o: any) => !vtOf(o)
          const topLevelOrganizations = {
            assigned: selectedOrgs
              .filter(isTopLevel)
              .map((o) => normalizeOrgId(o.id)!)
              .filter(Boolean),
            restricted: exclusions
              .filter(isTopLevel)
              .map((o) => normalizeOrgId(o.id)!)
              .filter(Boolean),
          }

          // ---- VT buckets from actual selections ---------------------------------
          const vtMap: Record<string, VtOrgBucket> = {}
          for (const org of selectedOrgs) {
            const vtId = vtOf(org)
            if (!vtId) continue
            vtMap[vtId] ??= {
              virtualTenantId: vtId,
              organizations: { assigned: [], restricted: [] },
            }
            vtMap[vtId].organizations.assigned.push(normalizeOrgId(org.id)!)
          }
          for (const ex of exclusions) {
            const vtId = vtOf(ex)
            if (!vtId) continue
            vtMap[vtId] ??= {
              virtualTenantId: vtId,
              organizations: { assigned: [], restricted: [] },
            }
            vtMap[vtId].organizations.restricted.push(normalizeOrgId(ex.id)!)
          }
          for (const v of Object.values(vtMap)) {
            v.organizations.assigned = Array.from(new Set(v.organizations.assigned))
            v.organizations.restricted = Array.from(new Set(v.organizations.restricted))
          }

          // If empty, seed VT buckets only from context (never tenant)
          let vtBuckets: VtOrgBucket[] = Object.values(vtMap)
          if (vtBuckets.length === 0 && vtContextIds.size > 0) {
            vtBuckets = Array.from(vtContextIds)
              .filter((v) => v && v !== tenantId)
              .map((vtId) => ({
                virtualTenantId: vtId,
                organizations: { assigned: [], restricted: [] },
              }))
          }

          // ---- Build per-VT bodies ------------------------------------------------
          const vtBodies: VtBody[] = vtBuckets.map((vto) => {
            const vtId = vto.virtualTenantId

            const vtRoles: RoleOut[] = (selectedRoles || [])
              .filter((r: any) => vtIdsForRole(r).has(vtId)) // <— was vtOfRole(r) === vtId
              .map((r: any) => ({ id: String(r.id), name: String(r.displayName) }))

            const vtMetadata = (metadataArr || [])
              .filter((m: any) => normalizeVtId(m.virtualTenantId) === vtId)
              .reduce((acc: Record<string, unknown>, m: any) => {
                acc[m.key] = m.value
                return acc
              }, {})

            return {
              virtualTenantId: vtId,
              organizations: {
                assigned: vto.organizations.assigned.map((x) => normalizeOrgId(x!)),
                restricted: vto.organizations.restricted.map((x) => normalizeOrgId(x!)),
              },
              roles: vtRoles,
              metadata: vtMetadata,
            }
          })

          // ---- Top-level roles/metadata for non-VT mode ---------------------------
          const topLevelRoles: RoleOut[] = (selectedRoles || []).map((role: any) => ({
            id: String(role.id),
            name: String(role.displayName),
          }))

          const topLevelMetadata = (metadataArr || [])
            .filter((m: any) => !m.virtualTenantId)
            .reduce((acc: Record<string, unknown>, m: any) => {
              acc[m.key] = m.value
              return acc
            }, {})

          // ---- Final body ---------------------------------------------------------
          const base: DomainUserPayload = {
            asureIdentityUserId: String(asureIdUser.id),
            profile: {
              firstName: asureIdUser.firstName ?? '',
              lastName: asureIdUser.lastName ?? '',
              email: asureIdUser.email ?? '',
            },
            roles: [],
            metadata: {},
          }

          const body: DomainUserPayload =
            vtBodies.length > 0
              ? { ...base, virtualTenantOrganizations: vtBodies }
              : {
                  ...base,
                  organizations: topLevelOrganizations,
                  roles: topLevelRoles,
                  metadata: topLevelMetadata,
                }

          // ---- Call domain API ----------------------------------------------------
          const applicationClientId = classicApp.clientId
          const vtIds = vtBodies.map((v) => v.virtualTenantId)

          try {
            // Decide per-application: always POST on create. On modify, POST when the application
            // is newly added (didn't exist on originalUserData), otherwise PUT to update.
            let response: any
            const originalApps = Array.isArray(originalUserData) ? originalUserData : []
            const originalAppExists = originalApps.some(
              (a: any) => a?.id === classicApp.id
            )
            if (mode === 'create') {
              response = await postUser(applicationClientId, body, tenantId, vtIds)
            } else {
              if (!originalAppExists) {
                // Newly added legacy application on modify -> create in AsureID
                response = await postUser(applicationClientId, body, tenantId, vtIds)
              } else {
                // Existing legacy application on user -> update in AsureID
                response = await putUser(
                  asureIdUser.id,
                  applicationClientId,
                  body,
                  tenantId,
                  vtIds
                )
              }
            }
             return {
              success: response.success,
              applicationId: classicApp.clientId,
              error: response.error,
            }
          } catch (error) {
            console.error(`Error posting to application ${classicApp.clientId}:`, error)
            return {
              success: false,
              applicationId: classicApp.clientId,
              error: error instanceof Error ? error.message : 'Failed to communicate with application service',
            }
          }
        })
      )

      return postResults
    },
    /**
     * Roll back legacy symlink roles for a failed legacy application post.
     * Removes all isLegacyRoleSymLink roles for the given user, application, and virtualTenantId.
     */
    async roleBackFailedLegacyPost(
      userId: string,
      applicationId: string,
      tenantId: string,
      userContextRoleIds: string[]
    ) {
      if (!userId || !applicationId) return
      // 1. Fetch all roles for the user
      const response = await fetchRequest(queries.LIST_ROLES_FOR_USER, { userId })
      const allRoles = response?.data?.listRolesForUser?.items || []
      // 2. Find legacy symlink roles for the failed app and VT
      const legacySymlinkRoles = allRoles.filter(
        (r: any) =>
          r.isLegacyRoleSymLink &&
          r.applications?.some((a: any) => a.clientId === applicationId)
      )
      if (!legacySymlinkRoles.length) return
      const { email, firstName, lastName, username } = this.getActiveUser
      // 3. Remove these roles from the user
      await fetchRequest(UPDATE_USER_WITH_USER_CONTEXT, {
        userContextRoleIds: userContextRoleIds,
        userId,
        input: { email, firstName, lastName, username, tenantId },
        rolesToAdd: [],
        rolesToRemove: [],
        rulesToAdd: [],
        rulesToRemove: [],
        legacyAppRolesToAdd: [],
        legacyAppRolesToRemove: legacySymlinkRoles.map((r: any) => r.id),
      })
    },

    // Keep or create the app object in inProgressUser.applications
    ensureAppObject(applicationId: string): Application {
      let app = this.getInProgressApplicationById(applicationId) as any
      if (!app) {
        app = {
          id: applicationId,
          organizations: [],
          roles: [],
          groups: [],
          exclusions: [],
          metadata: {},
          status: 0, // deselected
        }
        this.inProgressUser.applications.unshift(app)
      }
      return app
    },

    collectVtContextIdsFromApp(app: any): string[] {
      const normalizeVtId = (id?: string) => {
        if (!id) return undefined
        const parts = id.split(':')
        return parts.length > 1 ? parts[1] : id
      }

      const addFromOrg = (o: any, into: Set<string>) => {
        if (!o) return
        // Only add if it's actually a virtual tenant or region
        if (o.classification === 'virtualTenant' || o.classification === 'region') {
          const v = normalizeVtId(o.id)
          if (v) into.add(v)
        }
        // Only check parents that are VT/Region - don't add all parent IDs
        for (const p of o.parents ?? []) {
          if (p?.classification === 'virtualTenant' || p?.classification === 'region') {
            const v = normalizeVtId(p.id)
            if (v) into.add(v)
          }
        }
      }

      const ids = new Set<string>()
      for (const o of app.organizations ?? []) addFromOrg(o, ids)
      for (const ex of app.exclusions ?? []) addFromOrg(ex?.organization ?? ex, ids)
      for (const r of app.roles ?? []) addFromOrg(r?.organization, ids)

      return Array.from(ids)
    },

    /** Mark a legacy app as deselected but keep it with empty payloads, remembering VT ids */
    deselectClassicApplication(applicationId: string) {
      const app = this.ensureAppObject(applicationId)

      // Remember VT ids from whatever was selected before wiping
      app.vtContextIds = this.collectVtContextIdsFromApp(app)

      // Wipe selections
      app.organizations = []
      app.exclusions = []
      app.roles = []
      app.groups = []
      app.status = 0
      if (app.metadata.some((m: any) => m.key === 'active')) {
        // set app.metadata.key active value to be false
        app.metadata = app.metadata.map((m: any) => {
          if (m.key === 'active') {
            return { key: 'active', value: false, virtualTenantId: m.virtualTenantId }
          }
          return m
        })
      } else {
        app.metadata = {}
      }
    },

    setUpdateData(updateData: any) {
      this.originalUserData = JSON.parse(JSON.stringify(updateData))
      this.inProgressUser.applications = JSON.parse(JSON.stringify(updateData))

      // If updateData contains metadata from legacy transformation, ensure it's properly stored
      this.inProgressUser.applications.forEach((app) => {
        if (!app.metadata && updateData.find((orig) => orig.id === app.id)?.metadata) {
          app.metadata = updateData.find((orig) => orig.id === app.id).metadata
        }
      })
    },
    setApplicationProgress(applicationId: string, progress: ApplicationStep[]) {
      this.applicationProgress[applicationId] = progress
    },
    diffUserApplications(
      originalData: any[] = [],
      updatedData: any[] = [],
      modernApps: any[] = [],
      classicApps: any[] = [],
      tenantId: string
    ) {
      const toIdSet = (arr: any[] = []) =>
        new Set((arr || []).map((a) => a?.id).filter(Boolean))
      const modernIds = toIdSet(modernApps)
      const classicIds = toIdSet(classicApps)

      const originalById = new Map(
        (originalData || []).filter((a) => a?.id).map((a) => [a.id, a])
      )
      const updatedById = new Map(
        (updatedData || []).filter((a) => a?.id).map((a) => [a.id, a])
      )
      const appIds = new Set<string>([...originalById.keys(), ...updatedById.keys()])

      const isDeselected = (app: any) =>
        app?.status === 0 || app?.selected === false || app?.enabled === false
      const normEx = (e: any, appId: string) => ({
        ...e,
        id: e?.id ?? e?.organization?.id,
        applicationId: e?.applicationId ?? appId,
      })

      // Simple role key - just the role ID, ignore all scoping/enrichment
      const roleKey = (r: any) => String(r?.id || '')

      const addDiff = (after: any[] = [], before: any[] = []) => {
        const beforeIds = new Set((before || []).map(roleKey))
        return (after || []).filter((x) => !beforeIds.has(roleKey(x)))
      }
      const removeDiff = (before: any[] = [], after: any[] = []) => {
        const afterIds = new Set((after || []).map(roleKey))
        return (before || []).filter((x) => !afterIds.has(roleKey(x)))
      }

      const dedupeBy = (arr: any[], keyFn: (x: any) => string) =>
        Array.from(new Map(arr.map((x) => [keyFn(x), x])).values())

      const dedupeLegacyRoles = (arr: any[]) =>
        Array.from(
          new Map(
            arr.map((x: any) => [`${x.applicationId}:${x.tenantId}:${x.roleId}`, x])
          ).values()
        )

      const tenantFor = (roleOrOrg: any, app: any) => {
        const parents =
          roleOrOrg?.organization?.parents ??
          roleOrOrg?.parents ??
          app?.organizations?.[0]?.parents ??
          []
        const p = (parents || []).find(
          (y: any) =>
            y?.classification === 'virtualTenant' || y?.classification === 'region'
        )
        return p?.id ?? tenantId
      }

      const classify = (appId: string) => {
        if (modernIds.has(appId)) return 'modern' as const
        if (classicIds.has(appId)) return 'classic' as const
        const sample = updatedById.get(appId) ?? originalById.get(appId)
        if (!sample) return 'none' as const
        return Array.isArray(sample.exclusions)
          ? ('modern' as const)
          : ('classic' as const)
      }

      const out = {
        modern: {
          rolesToAdd: [] as any[],
          rolesToRemove: [] as any[],
          exclusionsToAdd: [] as any[],
          exclusionsToRemove: [] as any[],
        },
        legacy: {
          rolesToAdd: [] as any[],
          rolesToRemove: [] as any[],
          exclusionsToAdd: [] as any[],
          exclusionsToRemove: [] as any[],
        },
      }

      for (const appId of appIds) {
        const oldApp = originalById.get(appId)
        const newApp = updatedById.get(appId)
        const kind = classify(appId)
        if (kind === 'none') continue

        // ADDED app → everything in updated goes to ...toAdd
        if (!oldApp && newApp) {
          if (kind === 'modern') {
            out.modern.rolesToAdd.push(...(newApp.roles || []))
            out.modern.exclusionsToAdd.push(
              ...(newApp.exclusions || []).map((e: any) => normEx(e, appId))
            )
          } else {
            out.legacy.rolesToAdd.push(
              ...(newApp.roles || []).map((r: any) => ({
                roleId: r.id,
                applicationId: appId,
                tenantId: tenantFor(r, newApp),
              }))
            )
            out.legacy.exclusionsToAdd.push(
              ...(newApp.exclusions || []).map((e: any) => normEx(e, appId))
            )
          }
          continue
        }

        // REMOVED app
        if (oldApp && (!newApp || isDeselected(newApp))) {
          if (kind === 'modern') {
            out.modern.rolesToRemove.push(...(oldApp.roles || []))
            out.modern.exclusionsToRemove.push(
              ...(oldApp.exclusions || []).map((e: any) => normEx(e, appId))
            )
          } else {
            // Legacy app removal
            out.legacy.rolesToRemove.push(
              ...(oldApp.roles || []).map((r: any) => ({
                roleId: r.id,
                applicationId: appId,
                tenantId: tenantFor(r, oldApp),
              }))
            )
            out.legacy.exclusionsToRemove.push(
              ...(oldApp.exclusions || []).map((e: any) => normEx(e, appId))
            )
            // --- Add: If metadata.active === true, set active: false in updatedData ---
          }
          continue
        }

        // CHANGED app
        if (oldApp && newApp) {
          if (kind === 'modern') {
            // Simple role diff using just role ID
            out.modern.rolesToAdd.push(...addDiff(newApp.roles || [], oldApp.roles || []))
            out.modern.rolesToRemove.push(
              ...removeDiff(oldApp.roles || [], newApp.roles || [])
            )

            // exclusions diff
            const oldEx = (oldApp.exclusions || []).map((e: any) => normEx(e, appId))
            const newEx = (newApp.exclusions || []).map((e: any) => normEx(e, appId))
            out.modern.exclusionsToAdd.push(...addDiff(newEx, oldEx))
            out.modern.exclusionsToRemove.push(...removeDiff(oldEx, newEx))
          } else {
            // legacy roles
            const oldRoles = oldApp.roles || []
            const newRoles = newApp.roles || []
            const oldIds = new Set(oldRoles.map((r: any) => r?.id))
            const newIds = new Set(newRoles.map((r: any) => r?.id))
            for (const r of newRoles)
              if (!oldIds.has(r?.id))
                out.legacy.rolesToAdd.push({
                  roleId: r.id,
                  applicationId: appId,
                  tenantId: tenantFor(r, newApp),
                })
            for (const r of oldRoles)
              if (!newIds.has(r?.id))
                out.legacy.rolesToRemove.push({
                  roleId: r.id,
                  applicationId: appId,
                  tenantId: tenantFor(r, oldApp),
                })

            const oldEx = (oldApp.exclusions || []).map((e: any) => normEx(e, appId))
            const newEx = (newApp.exclusions || []).map((e: any) => normEx(e, appId))
            out.legacy.exclusionsToAdd.push(...addDiff(newEx, oldEx))
            out.legacy.exclusionsToRemove.push(...removeDiff(oldEx, newEx))
          }
        }
      }

      // Final cleanup: remove conflicts using simple role ID key
      const removeConflicts = (toAdd, toRemove, keyFn) => {
        const addKeys = new Set(toAdd.map(keyFn))
        const removeKeys = new Set(toRemove.map(keyFn))
        const conflictKeys = new Set([...addKeys].filter((k) => removeKeys.has(k)))

        return {
          toAdd: toAdd.filter((item) => !conflictKeys.has(keyFn(item))),
          toRemove: toRemove.filter((item) => !conflictKeys.has(keyFn(item))),
        }
      }

      // Remove conflicts using simple role ID
      const modernRolesFixed = removeConflicts(
        out.modern.rolesToAdd,
        out.modern.rolesToRemove,
        roleKey
      )
      out.modern.rolesToAdd = modernRolesFixed.toAdd
      out.modern.rolesToRemove = modernRolesFixed.toRemove

      const modernExclusionsFixed = removeConflicts(
        out.modern.exclusionsToAdd,
        out.modern.exclusionsToRemove,
        (x) => String(x.id)
      )
      out.modern.exclusionsToAdd = modernExclusionsFixed.toAdd
      out.modern.exclusionsToRemove = modernExclusionsFixed.toRemove

      const legacyRoleKey = (x) => `${x.applicationId}:${x.tenantId}:${x.roleId}`
      const legacyRolesFixed = removeConflicts(
        out.legacy.rolesToAdd,
        out.legacy.rolesToRemove,
        legacyRoleKey
      )
      out.legacy.rolesToAdd = legacyRolesFixed.toAdd
      out.legacy.rolesToRemove = legacyRolesFixed.toRemove

      const legacyExclusionsFixed = removeConflicts(
        out.legacy.exclusionsToAdd,
        out.legacy.exclusionsToRemove,
        (x) => String(x.id)
      )
      out.legacy.exclusionsToAdd = legacyExclusionsFixed.toAdd
      out.legacy.exclusionsToRemove = legacyExclusionsFixed.toRemove

      // Deduplicate within each array
      out.modern.rolesToAdd = dedupeBy(out.modern.rolesToAdd, roleKey)
      out.modern.rolesToRemove = dedupeBy(out.modern.rolesToRemove, roleKey)
      out.modern.exclusionsToAdd = dedupeBy(out.modern.exclusionsToAdd, (x) =>
        String(x.id)
      )
      out.modern.exclusionsToRemove = dedupeBy(out.modern.exclusionsToRemove, (x) =>
        String(x.id)
      )
      out.legacy.rolesToAdd = dedupeLegacyRoles(out.legacy.rolesToAdd)
      out.legacy.rolesToRemove = dedupeLegacyRoles(out.legacy.rolesToRemove)
      out.legacy.exclusionsToAdd = dedupeBy(out.legacy.exclusionsToAdd, (x) =>
        String(x.id)
      )
      out.legacy.exclusionsToRemove = dedupeBy(out.legacy.exclusionsToRemove, (x) =>
        String(x.id)
      )

      return out
    },
    setApplicationComplete(applicationId: string) {
      const app = this.inProgressUser.applications.find((app) => app.id === applicationId)
      if (app) {
        app.status = 2
      }
    },
    setApplicationCurrentStep(applicationId: string, step: number) {
      const app = this.inProgressUser.applications.find((app) => app.id === applicationId)
      if (app) {
        app.currentStep = step
      }
    },
    setLegacySymLinkRoles(roles: any[]) {
      this.legacySymLinkRoles = roles
    },
    removeRoles(roles: any[]) {
      roles.forEach((role) => {
        const isComposite = role.organization?.id?.includes?.(':')
        const isVT = ['virtualTenant', 'region'].includes(
          role.organization?.classification
        )

        if (isComposite || isVT) {
          this.removeRolesByVirtualTenant(
            role.application?.id,
            role.id,
            role.organization?.id
          )
        } else {
          this.removeAssignment(
            'roles',
            role.application?.id,
            role.id,
            role.organization?.id
          )
        }
      })
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
