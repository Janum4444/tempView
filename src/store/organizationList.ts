import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import { Pagination } from '@/common/types'

export const useOrganizationStore = defineStore('organization', {
  state: () => ({
    organization: [] as Array<any>,
    currentOrganizationList: [] as Array<any>,
    currentOrganization: null as any,
    sortField: 'name',
    sortOrder: 'ASC',
    organizationListPagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as Pagination,

    organizationListCurrentPage: 1,
    currentOrganizationId: '',
    tenantId: '',
  }),

  getters: {
    getOrganization: (state) => state.organization,
    getCurrentOrganization: (state) => state.currentOrganization,
    getTenantID: (state) => state.tenantId,
    getCurrentOrganizationList: (state) => state.currentOrganizationList,
    getSortBy: (state) => state.sortField,
    getSortOrder: (state) => state.sortOrder,
  },

  actions: {
    async fetchOrganizations(
      offset: number = 0,
      limit: number = 100,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest(queries.LIST_USER_ASSIGNMENT_ORGS, {
        offset,
        limit: this.organizationListPagination?.perPage ?? limit,
        sortBy: sortBy ? sortBy : 'name',
        orderBy: orderBy ? orderBy : 'ASC',
        filter: filter ? filter : null,
        filterBy: filterBy ? filterBy : null,
      })

      if (sortBy) this.sortField = sortBy;
      if (orderBy) this.sortOrder = orderBy;
      this.currentOrganizationList = response.data.listUserAssignmentOrganizations.items
      this.organizationListPagination =
        response.data.listUserAssignmentOrganizations.pagination
    },

    async fetchOrganizationsById(orgId: string) {
      const response = await fetchRequest(queries.GET_ORGANIZATION_BY_ID, {
        id: orgId,
      })
      this.currentOrganization = response.data.organization
    },

    async updatePageInformation() {
      
        const response = await fetchRequest(queries.LIST_USER_ASSIGNMENT_ORGS, {
          offset: this.organizationListPagination.page,
          limit: this.organizationListPagination.perPage,
          sortBy: this.sortField,
          orderBy: this.sortOrder,
          filter: this.filter || null,
          filterBy: this.filterBy || null,
        })

        this.currentOrganizationList = response.data.listUserAssignmentOrganizations.items;
        this.organizationListPagination = response.data.listUserAssignmentOrganizations.pagination;
    },

    async sortByField(field: string) {
      const orderBy =
        this.sortField === field && this.sortOrder === 'ASC' ? 'DESC' : 'ASC'

      this.fetchOrganizations(
        0,
        this.organizationListPagination.perPage,
        field,
        orderBy,
        this.filter,
        this.filterBy
      );

      this.sortField = field;
      this.sortOrder = orderBy;
    },

    async filterByFunc(filter: string, filterBy: string) {
      this.filter = filter
      this.filterBy = filterBy

      this.fetchOrganizations(
        0,
        this.organizationListPagination.perPage,
        this.sortField,
        this.sortOrder,
        filter,
        filterBy
      )
    },

    async setSortBy(sortBy: string) {
      if (this.sortField === sortBy) {
        this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC'
      } else {
        this.sortField = sortBy
        this.sortOrder = 'ASC'
      }

      this.organization.sort((a, b) => {
        if (a[sortBy] < b[sortBy]) return this.sortOrder === 'ASC' ? -1 : 1
        if (a[sortBy] > b[sortBy]) return this.sortOrder === 'ASC' ? 1 : -1

        return 0
      })
    },

    async setSearchTerm(searchTerm: string) {
      const originalOrganizations = [...this.organization]

      if (searchTerm) {
        this.organization = originalOrganizations.filter((org) =>
          org.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      } else {
        this.organization = this.originalOrganization
      }
    },
  },

  persist: {
    storage: sessionStorage,
  },
})
