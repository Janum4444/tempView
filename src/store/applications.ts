import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import { mutations } from '@/graphql/mutations'
import { Pagination } from '@/common/types'
import { PERMISSIONS } from '@/graphql/queries/roles'
import { CREATE_PERMISSION } from '@/graphql/mutations/application'
import { getMetaData } from '@/graphql/domain_api_requests'

export interface CallbackUrls { id: string, value: string };
export const useApplicationStore = defineStore('application', {
  state: () => ({
    applications: [] as Array<any>,
    applicationsForUserCreation: [] as Array<any>,
    currentApplicationList: [] as Array<any>,
    currentApplication: null as any,
    sortField: 'name',
    sortOrder: 'ASC',
    applicationListPagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as Pagination,
    applicationListCurrentPage: 1,
    originalApplications: [] as Array<any>,
    searchTerm: '',
  }),
  getters: {
    getApplications: (state) => {
      let filteredApps = state.applications
      if (state.searchTerm) {
        filteredApps = filteredApps.filter((app) =>
          app.name.toLowerCase().includes(state.searchTerm.toLowerCase())
        )
      }
      return filteredApps.sort((a, b) => a.name.localeCompare(b.name))
    },
    getApplicationsForUserCreation: (state) => state.applicationsForUserCreation,
    getCurrentApplication: (state) => state.currentApplication,
    getCurrentApplicationList: (state) => {
      // return the current application list based on the current page and perPage
      const start =
        (state.applicationListPagination?.page - 1) *
        state.applicationListPagination?.perPage
      const end = start + state.applicationListPagination.perPage
      // ensure only unique application ids are returned
      return state.applications.slice(start, end)
    },
    getSortBy: (state) => state.sortField,
    getSortOrder: (state) => state.sortOrder,
    getApplicationById: (state) => (id: string) => {
      let app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app
    },
    getIsApplicationEvolution: (state) => (id: string) => {
      const app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app ? app.clientId === import.meta.env.VITE_APP_EVOLUTION_CLIENT_ID : false
    },
    getIsApplicationAHR: (state) => (id: string) => {
      const app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app ? app.clientId === import.meta.env.VITE_APP_AHR_CLIENT_ID : false
    },
    applicationIsClassic: (state) => (id: string) => {
      const app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app ? app.classification === 'LEGACY' : false
    },
    getApplicationClientIdById: (state) => (id: string) => {
      const app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app ? app.clientId : ''
    },
    getModernApplications: (state) => {
      const modernApps = state.applications.length > 0
        ? state.applications.filter((app) => app.classification === 'MODERN')
        : state.applicationsForUserCreation.filter((app) => app.classification === 'MODERN')
      return modernApps
    },
    getLegacyApplications: (state) => {
      const legacyApps = state.applications.length > 0
        ? state.applications.filter((app) => app.classification === 'LEGACY')
        : state.applicationsForUserCreation.filter((app) => app.classification === 'LEGACY')
      return legacyApps
    },
    getApplicationNameById: (state) => (id: string) => {
      let app = state.applications.find((app) => app.id === id) ?? state.applicationsForUserCreation.find((app) => app.id === id)
      return app ? app.displayName : ''
    },
    getApplicationNameByClientId: (state) => (clientId: string) => {
      let app = state.applications.find((app) => app.clientId === clientId) ?? state.applicationsForUserCreation.find((app) => app.clientId === clientId)
      return app ? app.displayName : ''
    },
  },
  actions: {
    async fetchApplications(userContextRoleIds: Array<string>) {
      const response = await fetchRequest(queries.LIST_APPLICATIONS_FOR_USER, {
        userContextRoleIds,
      })
      // unique applications only filter out duplicate id objects
      const uniqueApplications = Array.from(
        new Set(response.data.listApplicationsForUser.map((app: any) => app.id))
      ).map((id: string) =>
        response.data.listApplicationsForUser.find((app: any) => app.id === id)
      )
      this.applications = uniqueApplications.filter((app: any) => app.clientId !== import.meta.env.VITE_APP_ASURE_PORTAL_CLIENT_ID)
      this.originalApplications = uniqueApplications // store original applications for search functionality
    },
    async fetchApplicationsForUserCreation(userContextRoleIds: Array<string>) {
      const response = await fetchRequest(queries.LIST_APPLICATIONS_FOR_USER_CREATION, {
        userContextRoleIds,
      })
      // unique applications only filter out duplicate id objects
      const uniqueApplications = Array.from(
        new Set(response.data.listApplicationsForUserCreation.map((app: any) => app.id))
      ).map((id: string) =>
        response.data.listApplicationsForUserCreation.find((app: any) => app.id === id)
      )
      this.applicationsForUserCreation = uniqueApplications.filter((app: any) => app.clientId !== import.meta.env.VITE_APP_ASURE_PORTAL_CLIENT_ID)
      this.applications = uniqueApplications.filter((app: any) => app.clientId !== import.meta.env.VITE_APP_ASURE_PORTAL_CLIENT_ID)
    },
    async fetchPermissionsForApplication(applicationId) {
      const payload = {
        applicationId: applicationId,
        offset: null,
        limit: 100,
        sortBy: null,
        orderBy: null,
        filter: null,
        filterBy: null,
      }

      const response = await fetchRequest(queries.LIST_APPLICATION_PERMISSIONS, payload)
      return response.data?.listApplicationPermissions.items
    },
    async fetchOrganizationApplications(
      tenantId: string,
      offset: number = 0,
      limit: number = 100,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest(queries.LIST_TENANT_APPLICATIONS, {
        tenantId,
        offset,
        limit,
        sortBy,
        orderBy,
        filter,
        filterBy,
      })
      // unique applications only filter out duplicate id objects
      const uniqueApplications = Array.from(
        new Set(response.data.listTenantApplications.items.map((app: any) => app.id))
      ).map((id: string) =>
        response.data.listTenantApplications.items.find((app: any) => app.id === id)
      )
      this.applications = uniqueApplications
      this.applicationListPagination = response.data.listTenantApplications.pagination
    },
    async updatePageInformation(paginationDetails: Pagination) {
      // we changed pages - do we have enough users to fill the page?
      // how many users do we need to go to the new page
      const requiredApplications =
        (paginationDetails.page - 1) * paginationDetails.perPage
      const applicationListLength = this.applications.length
      if (requiredApplications >= applicationListLength) {
        // we need to fetch more applications
      } else {
        // just update the userListPaginationDetails
        this.applicationListPagination = {
          total: paginationDetails.total,
          page: paginationDetails.page,
          pageCount: Math.ceil(paginationDetails.total / paginationDetails.perPage),
          perPage: paginationDetails.perPage,
        }
      }
    },
    async setSortBy(sortBy: string) {
      // if sortBy is the same as current sortField, toggle sortOrder
      if (this.sortField === sortBy) {
        this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC'
      } else {
        this.sortField = sortBy
        this.sortOrder = 'ASC' // reset to default ASC when changing sort field
      }
      this.applications.sort((a, b) => {
        if (a[sortBy] < b[sortBy]) return this.sortOrder === 'ASC' ? -1 : 1
        if (a[sortBy] > b[sortBy]) return this.sortOrder === 'ASC' ? 1 : -1
        return 0
      })
    },
    async setSearchTerm(searchTerm: string) {
      this.searchTerm = searchTerm
    },
    async getPermissions() {
      const response = await fetchRequest(PERMISSIONS)
      return response.data?.permissions?.items ?? []
    },
    async createPermission(input) {
      const roleInput = {
        input,
      }
      const response = await fetchRequest(CREATE_PERMISSION, roleInput)
      return response.data?.createPermission
    },
    async createCallbackUrl(id: string, callbackUrls: CallbackUrls[]) {
      let callbackUrlsVar: string | CallbackUrls[] = callbackUrls
      if (Array.isArray(callbackUrls)) {
        callbackUrlsVar = callbackUrls?.map((obj) => obj.value)?.join(',')
      }
      const variables = {
        id,
        input: {
          callbackUrls: callbackUrlsVar,
        },
      }

      try {
        const response = await fetchRequest(mutations.UPDATE_APPLICATION, variables)
        if (response?.data?.updateApplication) {
          return response.data.updateApplication
        } else {
          throw new Error('Update failed or returned no data')
        }
      } catch (error) {
        console.error('Failed to update application:', error)
        throw error
      }
    },
    async fetchApplicationMetaData(applicationId: string, org: any) {

      const response = await getMetaData(applicationId, org)
      if (response) return response
    },
    async getApplicationDetails(applicationId: string) {
      const response = await fetchRequest(queries.GET_APPLICATION_BY_ID, { id: applicationId })
      this.currentApplication = response.data?.application || null;
    },
    async removePermission(permissionId: string, applicationId: string) {
      const variables = {
        permissionId,
        applicationId,
      };

      try {
        const response = await fetchRequest(mutations.DELETE_PERMISSION, variables)
        if (response?.data?.removePermissionFromApplication) {

          return response.data.removePermissionFromApplication
        } else {
          throw new Error('Update failed or returned no data')
        }
      } catch (error) {
        console.error('Failed to update application:', error)
        throw error
      }
    }
  },
  persist: {
    storage: sessionStorage,
  },
})
