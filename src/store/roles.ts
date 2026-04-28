import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import { CREATE_ROLE } from '@/graphql/mutations/roles'
import { mutations } from '@/graphql/mutations'
import { getRoles } from '@/graphql/domain_api_requests'
interface User {
  id: number
  firstName: string
  lastName: string
  username: string
  email: string
  mobileNumber: string
}
export const useRolesStore = defineStore('roles', {
  state: () => ({
    roles: [] as Array<any>,
    permissions: [] as Array<any>,
    rolePagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as any,
    limit: 10,
    rolesByAppAndOrg: {} as Record<string, Record<string, Array<any>>>, // New property to store roles per application/organization
  }),
  getters: {
    getRoles: (state) => (state.roles?.length ? state.roles : []),
    getRoleById: (state) => (id: string) => {
      return state.roles.find((role) => role.id === id)
    },
    getRoleLimit: (state) => state.limit,
    getRoleTotal: (state) => {
      return state.rolePagination.total || state.roles.length
    },
  },
  actions: {
    async fetchRoles(
      userContextRoleIds: string[],
      appId: string,
      entityIds: string[],
      entityNameFilter?: string,
      roleNameFilter?: string,
      offset: number = 0
    ) {
      // Check if roles already exist for the given appId and any of the entityIds keep track of which orgIds we have already fetched roles for and save the ids of the ones without roles so we can fetch in the next step
      const fetchedEntityIds: string[] = []
      const missingEntityIds: string[] = []

      for (const entityId of entityIds) {
        if (this.rolesByAppAndOrg[appId]?.[entityId]) {
          fetchedEntityIds.push(entityId)
        } else {
          missingEntityIds.push(entityId)
        }
      }

      // if there are entityIds that don't have roles
      if (missingEntityIds.length > 0) {
        const missingRoles = await fetchRequest(
          queries.LIST_OF_ROLES_BY_APPLICATION_AND_ENTITIES,
          {
            userContextRoleIds,
            appIds: [appId],
            entityIds: missingEntityIds,
            entityNameFilter,
            roleNameFilter,
            limit: 100,
            offset,
          }
        )
        // Store the fetched roles
        missingEntityIds.forEach((id) => {
          this.rolesByAppAndOrg[appId] = this.rolesByAppAndOrg[appId] || {}
          this.rolesByAppAndOrg[appId][id] = missingRoles.data.listRolesByAppsAndEntities
        })
      }

      // now return all the roles that exist for this application and entityIds
      const roles = entityIds.flatMap((id) => this.rolesByAppAndOrg[appId]?.[id] || [])

      return roles
    },
    async fetchRolesByUserContextAppAndOrg(
      userContextRoleIds: string[],
      appIds?: string[],
      orgIds?: string[],
      roleNameFilter?: string,
      limit: number = 100,
      offset: number = 0
    ) {
      const response = await fetchRequest(
        queries.LIST_ROLES_BY_APPLICATIONS_AND_ORGANIZATIONS,
        {
          userContextRoleIds,
          appIds: appIds || null,
          organizationIds: orgIds || null,
          roleNameFilter: roleNameFilter || null,
          limit,
          offset,
        }
      )

      // Update store with fetched roles
      this.roles = response.data.listRolesByAppsAndOrganizations.items || []
      this.rolePagination = {
        total:
          response.data.listRolesByAppsAndOrganizations.pagination?.total ||
          this.roles.length,
        page: Math.floor(offset / limit) + 1,
        pageCount:
          response.data.listRolesByAppsAndOrganizations.pagination?.pageCount ||
          Math.ceil(this.roles.length / limit),
        perPage: limit,
      }

      return this.roles
    },
    roleChange(role, value) {
      const roleId = role?.id
      const orgId = role?.organization?.id

      this.roles = (this.roles || []).map((r) => {
        if (r?.id === roleId && r?.organization?.id === orgId) {
          return { ...r, selected: value }
        }
        return r
      })
    },
    async fetchRole(id: string) {
      const response = await fetchRequest(queries.ROLE, { id })
      return response.data.role
    },
    async fetchPermissionsList() {
      const response = await fetchRequest(queries.PERMISSIONS)
      return response.data.permissions
    },
    async fetchRolesByIdentifierIds(identifierIds: Array<string>) {
      const response = await fetchRequest(queries.LIST_ROLES_BY_IDENTIFIER_IDS, {
        identifierIds,
      })
      return response.data.listRolesByIdentifierIds
    },
    async fetchApplicationRoles() {
      const response = await fetchRequest(queries.LIST_APPLICATION_ROLES)
      return response.data.listApplicationRoles
    },

    async fetchAllPermissions() {
      const response = await fetchRequest(queries.ALL_PERMISSION)
      this.permissions = response.data.permissions.items
    },
    async createRole(roleInput) {
      const response = await fetchRequest(CREATE_ROLE, roleInput)
      return response.data?.createRole
    },
    async assignUserRole(roleId: string, user: User) {
      const response = await fetchRequest(mutations.ASSIGN_ROLE_TO_USER, { roleId, user })
      this.permissions = response.data.assignRoleToUser
    },
    async fetchClassicRoles(applicationId: string, organizations: Array<any>) {
      const response = await getRoles(applicationId, organizations)
      // in response[0].results for each in results add results[n].roles to array and then set to this.roles
      const allRoles = response[0]?.results?.flatMap((result) => result.roles)
      this.roles = allRoles
      return response
    },
    resetRoles() {
      // set all roles to not selected
      this.roles.forEach((role) => {
        role.selected = false
      })
    },
    setRoles(roles: Array<any>) {
      this.roles = roles
    },
    setRoleSelected(role: any, selected: boolean) {
      const idsHit = (a?: string, b?: string) => {
        if (!a || !b) return false
        return a === b || a.includes(b) || b.includes(a)
      }

      const rid = role?.id
      const oid = role?.organization?.id
      this.roles = (this.roles || []).map((r) =>
        r?.id === rid && idsHit(r?.organization?.id, oid) ? { ...r, selected } : r
      )
    },
    async fetchRoleById(id: string) {
      const response = await fetchRequest(queries.ROLE, { id })
      return response.data.role
    },
    clearRoles() {
      this.roles = []
      this.rolePagination = {
        total: 0,
        page: 1,
        pageCount: 0,
        perPage: 10,
      }
      this.rolesByAppAndOrg = {}
    },
    removeRolesByAppAndOrg(appId: string, entityId: string) {
      if (this.rolesByAppAndOrg[appId]?.[entityId]) {
        delete this.rolesByAppAndOrg[appId][entityId]
      }
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
