import { defineStore } from 'pinia'
import { fetchRequest, fetchRegularRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import {
  CREATE_USER_WITH_USER_CONTEXT,
  UPDATE_USER_WITH_USER_CONTEXT,
  UPDATE_USER,
} from '@/graphql/mutations/users'
import {
  Pagination,
  UserRole,
  VirtualTenantOrganization,
  UserOrganization,
} from '@/common/types'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import { getUser } from '@/graphql/domain_api_requests'
import { useAppStore } from '@/store/app'

interface applicationSummary {
  applicationId: string
  virtualTenantOrganizations?: Array<VirtualTenantOrganization>
  organizations?: Array<UserOrganization>
  roles: Array<UserRole>
  metadata: {
    [key: string]: any
  }
}

export interface LegacyUser {
  asureIdentityUserId: string
  profile: {
    firstName: string
    lastName: string
    email: string
  }
  organizations?: {
    assigned: string[]
    restricted: string[]
  }
  roles?: { id: string; name: string }[]
  metadata?: any
  virtualTenantOrganizations?: {
    virtualTenantId: string
    organizations: {
      assigned: string[]
      restricted: string[]
    }
    roles: {
      id: string
      name: string
    }[]
    metadata?: any
  }[]
}

export const useUsersStore = defineStore('user', {
  state: () => ({
    users: [] as Array<any>,
    currentUserList: [] as Array<any>,
    currentUser: null as any,
    currentLegacyUsersByApp: {} as Record<string, { user: LegacyUser; _ts: number }>,
    sortField: 'username',
    sortOrder: 'ASC',
    userListPagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as Pagination,
    userListCurrentPage: 1,
    currentOrganizationId: '',
    currentStep: ProfileStepperStep.START,
    newUserData: {} as any,
    applicationSummaryData: [] as any,
    currentUserContext: null as any,
    filter: '',
    currentUserSessions: [] as any[],
  }),
  getters: {
    getUsers: (state) => state.users,
    getCurrentUser: (state) => state.currentUser,
    getCurrentLegacyUsersByApplicationId: (state) => (applicationId: string) =>
      state.currentLegacyUsersByApp[applicationId],
    getCurrentUserList: (state) => state.currentUserList,
    getSortBy: (state) => state.sortField,
    getSortOrder: (state) => state.sortOrder,
    getApplicationSummaryData: (state) => state.applicationSummaryData,
    getNewUserData: (state) => state.newUserData,
    getApplicationSummaryDataByApplicationId: (state) => (applicationId: string) => {
      return state.applicationSummaryData.find(
        (app) => app.applicationId === applicationId
      )
    },
    getCurrentUserProfile: (state) => {
      return {
        id: state?.currentUser?.id,
        firstName: state?.currentUser?.firstName,
        lastName: state?.currentUser?.lastName,
        email: state?.currentUser?.email,
        username: state?.currentUser?.username,
      }
    },
  },
  actions: {
    async fetchUsers(input: {
      userContextRoleIds: string[]
      organizationIdFilter?: string | null
      usernameFilter?: string | null
      limit?: number
      offset?: number
      sortBy?: string | null // email | firstName | lastName | organizations | username
      orderBy?: string | null // ASC | DESC
    }) {
      // only refetch if the organizationIdFilter or userContextRoleIds have changed
      // if this.currentOrganizationId != old currentOrganizationId || this.filter != prev.filter
      const response = await fetchRequest(queries.LIST_ALL_USERS_BY_USERCONTEXT, {
        ...input,
      })
      if (input.sortBy) this.sortField = input.sortBy
      if (input.orderBy) this.sortOrder = input.orderBy
      this.users = response.data.listAllUsersByUserContext.items
      this.currentUserList = response.data.listAllUsersByUserContext.items
      this.userListPagination = response.data.listAllUsersByUserContext.pagination
      this.currentOrganizationId = input.organizationIdFilter
      this.currentUserContext = input.userContextRoleIds
    },
    async fetchUsersByOrganizationId(
      organizationId: string,
      offset: number = 0,
      limit: number = 100,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest(
        queries.GET_USERS_ASSIGNED_TO_TENANT_OR_ORGANIZATION_LIST,
        {
          id: organizationId,
          offset,
          limit: this.userListPagination?.perPage ?? limit,
          sortBy: sortBy ? sortBy : 'username',
          orderBy: orderBy ? orderBy : 'ASC',
          filter: filter ? filter : null,
          filterBy: filterBy ? filterBy : null,
        }
      )
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.currentUserList = response.data.listUsersAssignedToTenantOrOrganization.items
      this.userListPagination =
        response.data.listUsersAssignedToTenantOrOrganization.pagination
      this.currentOrganizationId = organizationId
    },
    async updatePageInformation() {
      const response = await fetchRequest(
        queries.GET_USERS_ASSIGNED_TO_TENANT_OR_ORGANIZATION_LIST,
        {
          id: this.currentOrganizationId,
          offset: this.userListPagination.page,
          limit: this.userListPagination.perPage,
          sortBy: this.sortField,
          orderBy: this.sortOrder,
          filter: this.filter || null,
          filterBy: this.filterBy || null,
        }
      )
      this.currentUserList = response.data.listUsersAssignedToTenantOrOrganization.items
      this.userListPagination =
        response.data.listUsersAssignedToTenantOrOrganization.pagination
    },
    nextStep() {
      if (this.currentStep < ProfileStepperStep.REVIEW) this.currentStep++
    },
    prevStep() {
      if (this.currentStep > ProfileStepperStep.START) this.currentStep--
    },
    resetForm() {
      this.newUserData = {}
      this.applicationSummaryData = []
      this.currentStep = ProfileStepperStep.START
    },
    async fetchUserById(userId: string) {
      const appStore = useAppStore()
      appStore.setLoading(true)
      try {
        const response = await fetchRequest(queries.GET_USER_BY_ID, {
          userId: userId,
        })
        this.currentUser = response.data?.user
      } finally {
        appStore.setLoading(false)
      }
    },
    async fetchLegacyUser(
      userId: string,
      clientId: string,
      applicationId: string,
      virtualTenantIds: string[]
    ) {
      const response = await getUser(userId, clientId, virtualTenantIds)
      this.currentLegacyUsersByApp[applicationId] = {
        user: response as LegacyUser,
        _ts: Date.now(),
      }
    },
    async forcePasswordReset() {
      const response = await fetchRequest(queries.FORCE_PASSWORD_RESET, {
        username: this.currentUser.username,
      })
      return response.data.adminForceUserPasswordReset === 'success' ? true : false
    },
    async setUserActivationStatus(userId: string, status: 'enable' | 'disable') {
      let response
      if (status === 'enable') {
        response = await fetchRequest(queries.ACTIVATE_USER, { id: userId })
      } else {
        response = await fetchRequest(queries.DEACTIVATE_USER, { id: userId })
      }
      // return success or failure
      if (response.data.activateUser || response.data.deactivateUser) {
        this.currentUser = {
          ...this.currentUser,
          status: status === 'enable' ? 'active' : 'disabled',
        }
        // also update the user in the users array
        const userIndex = this.currentUserList.findIndex((user) => user.id === userId)
        if (userIndex !== -1) {
          this.currentUserList[userIndex] = {
            ...this.currentUserList[userIndex],
            active: status === 'enable' ? true : false,
          }
        }
        return true
      } else {
        return false
      }
    },
    async deleteUser(userId: string) {
      await fetchRequest(queries.DELETE_USER, { id: userId })
      this.users = this.users.filter((user) => user.id !== userId)
    },
    setCurrentOrganizationId(orgId: string) {
      this.currentOrganizationId = orgId
    },
    async sortByField(field: string) {
      const orderBy =
        this.sortField === field && this.sortOrder === 'ASC' ? 'DESC' : 'ASC'
      const input = {
        userContextRoleIds: this.currentUserContext || [],
        organizationIdFilter: this.currentOrganizationId || null,
        usernameFilter: null,
        limit: 100,
        offset: 0,
        sortBy: field,
        orderBy: orderBy,
      }
      // we need to refetch users with the new sort
      await this.fetchUsers(input)
      this.sortField = field
      this.sortOrder = orderBy
    },
    async filterBySearch(filter: string) {
      this.filter = filter
      // we need to refetch users with the new filter
      const input = {
        userContextRoleIds: this.currentUserContext || [],
        organizationIdFilter: this.currentOrganizationId || null,
        usernameFilter: filter || null,
        limit: 100,
        offset: 0,
        sortBy: this.sortField || null,
        orderBy: this.sortOrder || null,
      }
      await this.fetchUsers(input)
    },
    createUserData(section: string, data: any) {
      // Replace the section data to ensure reactivity
      this.newUserData = {
        ...this.newUserData,
        [section]: data,
      }
    },
    setApplicationSummaryData(data: any) {
      const virtualTenantOrganizations = []
      const organizations = []
      //foreach org in data.organizations get the virtual tenant id from parents
      data.details.organizations.forEach((org: any) => {
        const virtualTenantId = org.parents.find(
          (parent: any) =>
            parent.classification === 'virtualTenant' ||
            parent.classification === 'region'
        )?.id
        if (virtualTenantId) {
          // check to see if an object in virtualTenantOrganization already exists with that virtualTenantId
          const existingVirtualTenant = virtualTenantOrganizations.find(
            (org: any) => org.virtualTenantId === virtualTenantId
          )
          if (existingVirtualTenant) {
            existingVirtualTenant.organizations.assigned.push(org)
          } else {
            virtualTenantOrganizations.push({
              virtualTenantId: virtualTenantId,
              organizations: {
                assigned: [org],
              },
            })
          }
        } else {
          // existing organization
          const existingOrg = organizations.find((org: any) => org.id === org.id)
          if (existingOrg) {
            existingOrg.assigned.push(org)
          } else {
            organizations.push({
              id: org.id,
              assigned: [org],
            })
          }
        }
      })
      // do the same thing for exclusions
      data.details.exclusions.forEach((org: any) => {
        // if one of the org parents is the id for a virtual tenant organization id then add this exclusion org to the list of organizations.restricted
        const orgParents = [...org.parents]
        // if any org parents are a virtual tenant
        const virtualTenantParent = orgParents.find(
          (parent: any) =>
            parent.classification === 'virtualTenant' ||
            parent.classification === 'region'
        )
        if (virtualTenantParent) {
          const existingVirtualTenantOrganization = virtualTenantOrganizations.find(
            (vto) => vto.virtualTenantId === virtualTenantParent.id
          )
          if (existingVirtualTenantOrganization) {
            if (existingVirtualTenantOrganization.hasOwnProperty('restricted')) {
              existingVirtualTenantOrganization.organizations.restricted.push(org)
            } else {
              existingVirtualTenantOrganization.organizations.restricted = [org]
            }
          } else {
            virtualTenantOrganizations.push({
              virtualTenantId: virtualTenantParent.id,
              organizations: {
                restricted: [org],
              },
            })
          }
        } else {
          const existingOrg = organizations.find((org: any) => org.id === org.id)
          if (existingOrg) {
            existingOrg.restricted.push(org)
          } else {
            organizations.push({
              id: org.id,
              restricted: [org],
            })
          }
        }
      })
      // map roles where displayName becomes name and id is id
      const mappedRoles = data.details.roles.map((role: any) => {
        return {
          id: role.id,
          name: role.displayName,
        }
      })
      const applicationData: applicationSummary = {
        applicationId: data.applicationId,
        virtualTenantOrganizations: virtualTenantOrganizations,
        organizations: organizations,
        roles: mappedRoles,
        metadata: data.details.additionalInfo,
      }

      // if the applicationId already exists, update it
      if (this.applicationSummaryData.length === 0) {
        this.applicationSummaryData = [...this.applicationSummaryData, applicationData]
      } else {
        const existingIndex = this.applicationSummaryData?.findIndex(
          (item) => item.applicationId === applicationData.applicationId
        )
        if (existingIndex !== -1) {
          this.applicationSummaryData[existingIndex] = applicationData
          return
        }
        // otherwise, add a new entry
        this.applicationSummaryData = [...this.applicationSummaryData, applicationData]
      }
    },
    resetApplicationSummaryData() {
      this.applicationSummaryData = []
    },
    async saveUserData(userContextRoleIds: string[], tenantId: string) {
      // check and make sure the username we gave them is not already taken
      const usernameValid = await this.generateUsername(
        this.newUserData.profileData.username
      )
      const input = {
        firstName: this.newUserData.profileData.firstName,
        lastName: this.newUserData.profileData.lastName,
        email: this.newUserData.profileData.email,
        tenantId: tenantId,
        username: usernameValid,
        phonenumber: this.newUserData.profileData.phoneNumber,
      }
      // if password method === 'manual', add password and isTempoaryPassword = true if requested
      if (this.newUserData.passwordData.passwordMethod === 'manual') {
        input['password'] = this.newUserData.passwordData.password
        input['isTemporaryPassword'] =
          this.newUserData.passwordData.requireChangeOnFirstLogin
      }
      const roleIds = this.applicationSummaryData.map((app) => {
        return app.details.roles.map((role: any) => role.id)
      })
      // if there are exclusions we need to create an object for each organizationid in the exclusions for each application like [ {applicationId: 'app1', notAppliesWithinOrganization: 'org1'}, {applicationId: 'app1', notAppliesWithinOrganization: 'org2'} ]
      const rules = this.applicationSummaryData.flatMap((app) => {
        return app.details.exclusions.map((orgId: string) => {
          return {
            applicationId: app.applicationId,
            notAppliesWithinOrganization: orgId,
          }
        })
      })
      return await fetchRequest(CREATE_USER_WITH_USER_CONTEXT, {
        userContextRoleIds: userContextRoleIds,
        input: input,
        roleIds: roleIds.flat(),
        rules: rules.length > 0 ? rules : null,
      })
    },
    async updateUserData(currentUserId: string, tenantId: string) {
      // TODO: Need to check the API input structure for updateUser
      // This is a placeholder for the actual update logic
      const input = {
        tenantId: tenantId,
      }

      const roleIds = this.applicationSummaryData.map((app) => {
        return app.details.roles.map((role: any) => role.id)
      })
      const rules = this.applicationSummaryData.flatMap((app) => {
        return app.details.exclusions.map((orgId: string) => {
          return {
            applicationId: app.applicationId,
            notAppliesWithinOrganization: orgId,
          }
        })
      })
      return await fetchRequest(UPDATE_USER, {
        id: currentUserId,
        input: input,
      })
    },
    generateUsername(username: string) {
      return fetchRequest(queries.NEXT_AVAILABLE_USERNAME, {
        username: username,
      })
        .then((response) => {
          return response.data.nextAvailableUsername
        })
        .catch((error) => {
          console.error('Error generating username:', error)
          throw error
        })
    },
    async clearCurrentOrganization() {
      this.currentOrganizationId = null
      // refetch with currentUserContext and no organization
      await this.fetchUsers(this.currentUserContext)
    },
    async fetchRolesForUser(userId: string) {
      const response = await fetchRequest(queries.LIST_ROLES_FOR_USER, {
        userId: userId,
        // TODO: iterate through pagination to get all roles
        limit: 1000,
      })
      // we'll take that response and convert it into the applicationSummaryData format

      return response
    },
    async updateUserRoles(userContextRoleIds: string[], userId: string) {
      return await fetchRequest(UPDATE_USER_WITH_USER_CONTEXT, {
        userContextRoleIds: userContextRoleIds,
        userId: userId,
      })
    },
    async fetchUserAssignmentOrganizations() {
      return await fetchRequest(queries.LIST_ALL_USER_ASSIGNMENT_ORGANIZATIONS, {
        offset: 0,
        limit: 100,
        sortBy: 'classification',
        orderBy: 'ASC',
        filter: 'virtualTenant',
        filterBy: 'classification',
        limitOrgTypeToSubVirtualTenant: true,
      })
    },
    async fetchExclusionsForUser(userId: string) {
      const response = await fetchRequest(queries.LIST_RULES_ASSIGNED_TO_USER, {
        userId: userId,
        limit: 1000,
        bypassCache: true,
      })

      this.currentUser.rules = response.data.listRulesAssignedToUser.items
    },
    async updatePhoneNumber(newPhoneNumber: string) {
      const response = await fetchRequest(UPDATE_USER, {
        id: this.currentUser.id,
        input: {
          username: this.currentUser.username,
          email: this.currentUser.email,
          firstName: this.currentUser.firstName,
          lastName: this.currentUser.lastName,
          mobileNumber: newPhoneNumber,
        },
      })
      this.currentUser.mobileNumber = newPhoneNumber
      return response.data.updateUser
    },
    async updateProfile(userId: string, inputData: any) {
      const response = await fetchRequest(UPDATE_USER, { id: userId, input: inputData })
      if (response && response.data && response.data.updateUser) {
        const updated = response.data.updateUser
        // update currentUser if it matches
        if (this.currentUser && this.currentUser.id === updated.id) {
          this.currentUser = { ...this.currentUser, ...updated }
        }
        // update in list if present
        const idx = this.currentUserList.findIndex((x: any) => x.id === updated.id)
        if (idx !== -1) {
          this.currentUserList[idx] = { ...this.currentUserList[idx], ...updated }
        }
        return updated
      }
      return null
    },
    async fetchUserSessions(userId: string) {
      const url = `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/sessions/user/${userId}`
      try {
        const response = await fetchRegularRequest(url);
        this.currentUserSessions = response?.sessions || []
        return this.currentUserSessions
      } catch (error) {
        console.error('Failed to fetch user sessions', error)
        return []
      }
    }
  },
  persist: {
    storage: sessionStorage,
  },
})
