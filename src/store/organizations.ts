import { defineStore, Store } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import {
  LIST_ORGANIZATION_ORGANIZATIONS,
  LIST_USER_ASSIGNMENT_ORGS,
  LIST_CHILD_ORGANIZATIONS,
  LIST_ORGANIZATIONS_BY_APP,
  LIST_ORGANIZATON_PARENT_TRAVERSAL,
  LIST_APPLICATIONS_FOR_ORGANIZATION,
  ORGANIZATION_BY_ID,
} from '@/graphql/queries/organizations'
import { queries } from '@/graphql/queries'
import { mutations } from '@/graphql/mutations'
import { Organization, Pagination } from '@/common/types'
import { fi } from 'intl-tel-input/i18n'

interface ListOrganizationOrganizationsResponse {
  data: {
    listAllOrganizationOrganizations: {
      items: Omit<Organization, 'description' | 'classification'>[]
    }
    listChildOrganizations?: Organization[]
  }
}

interface ListUserAssignmentOrgsResponse {
  data: {
    listUserAssignmentOrganizations: {
      items: Organization[]
      pagination: Pagination
    }
  }
}
interface Application {
  id
  name
  displayName
  description
  clientId
  callbackUrls
  createdAt
  updatedAt
  classification
}
interface OrganizationsState {
  organizations: Organization[]
  userAssignedOrganizations: Organization[]
  sortField: string
  sortOrder: string
  currentOrganization: {
    id: string
    available: Application[]
    enabled: Application[]
    inheritedDisabled: Application[]
    description: string
    name: string
    active: boolean
    displayName: string
    classification: string
    resourceId: string
    metadata: Record<string, any>
  }
  tenantId: string
  currentOrganizationList: Array<any>
  currentOrganizationListPagination: {
    page: number
    perPage: number
    total: number
    pageCount: number
  }
  organizationListPagination: {
    page: number
    perPage: number
    total: number
    pageCount: number
  }
  filter: string
  filterBy: string
  exclusionsOrganizationalTree: Array<{
    id: string
    name: string
    children: Array<{ id: string; name: string }>
  }>
  appOrganizations: Array<{ id: string; organizations: Organization[]; total?: number }>
  classificationFilter: string
  searchTerm: string
  selectedApplicationId: string | null
}

interface ListOrganizationsByAppResponse {
  data: {
    listOrganizationsByApp: []
    pagination: Pagination
  }
}

type OrganizationsGetters = {
  getOrganizations(state: OrganizationsState): Organization[]
  getUserAssignedOrganizations(state: OrganizationsState): Organization[]
  getSortBy(state: OrganizationsState): string
  getOrderBy(state: OrganizationsState): string
  getOrganizationNameById(state: OrganizationsState): (id: string) => string
  getOrganizationById(state: OrganizationsState): (id: String) => Organization | undefined
  getCurrentOrganization(
    state: OrganizationsState
  ): OrganizationsState['currentOrganization']
  getTenantID(state: OrganizationsState): string
  getCurrentOrganizationList(state: OrganizationsState): Array<any>
  getAppOrganizationById: (
    state: OrganizationsState
  ) => (applicationId: string, orgId: string) => Organization | undefined
  getOrganizationByIdFromCurrentList: (
    state: OrganizationsState
  ) => (id: string) => Organization | undefined
  isRootNode: (state: OrganizationsState) => (org: Organization) => boolean
}

interface OrganizationsActions {
  fetchOrganizationsByOrganizationId(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    organizationId: string,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  fetchListUserAssignmentOrganizations(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  returnChildOrganizations(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    ids: string[],
    offset?: number,
    filter?: string,
    filterBy?: string
  ): Promise<Omit<Organization, 'description' | 'classification'>[]>
  fetchApplicationsForOrganization(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoleIds: string[],
    organizationId: string
  ): Promise<Omit<Organization, 'description' | 'classification'>[]>
  getOrganizationParentTree(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoleIds: string[],
    organizationId: string
  ): Promise<Organization[]>
  fetchOrganizations(
    offset?: number,
    limit?: number,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  fetchOrganizationsById(orgId: string): Promise<void>
  updatePageInformation(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >
  ): Promise<void>
  sortByField(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    field: string
  ): void
  filterByFunc(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    filter: string,
    filterBy: string
  ): void
  setSortBy(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    field: string
  ): void
  setSearchTerm(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    term: string
  ): void
  setSelectedApplicationId(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    id: string | null
  ): void
  setSelectedClassification(
    this: Store<'organizations', OrganizationsState, OrganizationsGetters, OrganizationsActions>,
    classification: string
  ): void
  enableApplicationForOrganization(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoles: string[],
    organizationId: string,
    appId: string
  ): void
  getTenantClientAndVirtualTenant(id: string): Promise<{
    tenant: string | undefined
    client: string | undefined
    virtualTenant: string | undefined
  }>
  updateOrganization(organization: Partial<Organization>): void
  disableApplicationForOrganization(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoles: string[],
    organizationId: string,
    appId: string
  ): void
  fetchOrganizationRoles(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    organizationId: string
  ): Promise<void>
  fetchOrganizationsByApp(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoleIds: Array<string>,
    applicationId: string,
    organizationNameFilter?: string | null,
    removeTenants?: boolean
  ): Promise<Omit<Organization, 'description' | 'classification'>[]>
  organizationHasUserForApp(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoleIds: Array<string>,
    organizationId: string,
    appId: string
  ): Promise<boolean>
  fetchOrganizationsByTenantAndApp(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    userContextRoleIds: Array<string>,
    tenantIds: Array<string>,
    appIds?: Array<string>,
    classificationFilters?: Array<string>,
    organizationNameFilter?: string,
    limit?: number,
    offset?: number,
    sortBy?: string,
    orderBy?: string
  ): Promise<Omit<Organization, 'description' | 'classification'>[]>
  setCurrentOrganization(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    organization: Organization
  ): void
  getTenantClientAndVirtualTenant(id: string): Promise<{
    tenant: string | undefined
    client: string | undefined
    virtualTenant: string | undefined
  }>
  updateOrganization(organization: Partial<Organization>): void
  clearOrganizations(): void
  fetchOrganizationById(id: string): Promise<any>
  clearExclusionsOrganizationalTree(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >
  ): void
  setExclusionsOrganizationalTree(
    this: Store<
      'organizations',
      OrganizationsState,
      OrganizationsGetters,
      OrganizationsActions
    >,
    tree: Array<any>
  ): void
}

export const useOrganizationsStore = defineStore<
  'organizations',
  OrganizationsState,
  OrganizationsGetters,
  OrganizationsActions
>('organizations', {
  state: (): OrganizationsState => ({
    organizations: [],
    appOrganizations: [],
    userAssignedOrganizations: [],
    sortField: 'name',
    sortOrder: 'ASC',
    currentOrganization: {
      id: '',
      available: [],
      enabled: [],
      inheritedDisabled: [],
      description: '',
      name: '',
      active: false,
      displayName: '',
      classification: '',
      resourceId: '',
      metadata: {},
    },
    tenantId: '',
    currentOrganizationList: [] as Array<any>,
    currentOrganizationListPagination: {
      page: 1,
      perPage: 100,
      total: 0,
      pageCount: 0,
    },
    organizationListPagination: {
      page: 1,
      perPage: 10,
      total: 0,
      pageCount: 0,
    },
    filter: '',
    filterBy: '',
    exclusionsOrganizationalTree: [] as Array<{
      id: string
      name: string
      children: Array<{ id: string; name: string }>
    }>,
    classificationFilter: 'virtualTenant',
    searchTerm: '',
    selectedApplicationId: null,
  }),
  getters: {
    getOrganizations: (state) => state.organizations,
    getUserAssignedOrganizations: (state) => state.userAssignedOrganizations,
    getSortBy: (state) => state.sortField,
    getOrderBy: (state) => state.sortOrder,
    getOrganizationNameById: (state) => {
      return (id: string): string => {
        let organization
        organization = state.organizations.find((org) => org.id === id)
        if (!organization) {
          organization = state.userAssignedOrganizations.find((org) => org.id === id)
        }
        return organization ? organization.displayName : ''
      }
    },
    getOrganizationById: (state) => (id: string) => {
      return (
        state.organizations.find((org) => org.id === id) ||
        state.userAssignedOrganizations.find((org) => org.id === id) ||
        state.appOrganizations
          .flatMap((app) => app.organizations)
          .find((org) => org.id === id)
      )
    },
    getCurrentOrganization: (state) => state.currentOrganization,
    getTenantID: (state) => state.tenantId,
    getCurrentOrganizationList: (state) => state.currentOrganizationList,
    getSortOrder: (state) => state.sortOrder,
    getAppOrganizationById: (state) => (applicationId: string, orgId: string) => {
      const app = state.appOrganizations.find((app) => app.id === applicationId)
      if (app) {
        return app.organizations.find((org) => org.id === orgId)
      }
    },
    getOrganizationByIdFromCurrentList: (state) => (id: string) => {
      return state.currentOrganizationList.find((org) => org.id === id)
    },
    isRootNode:
      (state) =>
      (org: Organization): boolean => {
        // state.exclusionsOrganizationalTree can be used to check for root nodes
        return state.exclusionsOrganizationalTree.some((root) => root.id === org.id)
      },
  },
  actions: {
    async fetchOrganizationsByOrganizationId(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      organizationId,
      sortBy,
      orderBy,
      filter,
      filterBy
    ) {
      const response = await fetchRequest<ListOrganizationOrganizationsResponse>(
        LIST_ORGANIZATION_ORGANIZATIONS,
        {
          organizationId,
          offset: 0,
          limit: 100,
          sortBy: sortBy ?? this.sortField,
          orderBy: orderBy ?? this.sortOrder,
          filter: filter ?? null,
          filterBy: filterBy ?? null,
        }
      )
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.currentOrganizationList = response.data.listAllOrganizationOrganizations.items
    },

    async fetchListUserAssignmentOrganizations(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      sortBy,
      orderBy,
      filter,
      filterBy
    ) {
      const response = await fetchRequest<ListUserAssignmentOrgsResponse>(
        LIST_USER_ASSIGNMENT_ORGS,
        {
          offset: 0,
          limit: 100,
          sortBy: sortBy ?? this.sortField,
          orderBy: orderBy ?? this.sortOrder,
          filter: filter ?? null,
          filterBy: filterBy ?? null,
          limitOrgTypeToSubVirtualTenant: false,
        }
      )
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.userAssignedOrganizations =
        response?.data?.listUserAssignmentOrganizations?.items
    },
    async returnChildOrganizations(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      ids: string[],
      offset?,
      filter?: string,
      filterBy?: string
    ) {
      // so only include filters if they are provided, otherwise don't send them in the request at all
      const organizationInput = {
        ids,
        offset: offset ?? 0,
        limit: 100,
        sortBy: this.sortField,
        orderBy: this.sortOrder,
      }
      if(filter) {
        organizationInput['filter'] = filter
      }
      if(filterBy) {
        organizationInput['filterBy'] = filterBy
      }
      const response = await fetchRequest<ListOrganizationOrganizationsResponse>(
        LIST_CHILD_ORGANIZATIONS,
        organizationInput,
        undefined,
        {
          suppressGraphQLError: (resp: any) => {
            // If GraphQL returned the specific internal server error about
            // "Cannot return null for non-nullable field ListChildOrganizationsResponse.id",
            // we suppress surfacing it to the global error handler while still
            // returning any available data. This is temporary until backend is fixed.
            if (!resp || !Array.isArray(resp.errors)) return false
            return resp.errors.some((e: any) =>
              typeof e.message === 'string' &&
              e.message.includes(
                'Cannot return null for non-nullable field ListChildOrganizationsResponse.id'
              )
            )
          },
        }
      )

      const list = response?.data?.listChildOrganizations || []
      return Array.isArray(list) ? list.filter(Boolean) : []
    },
    async fetchOrganizationsByApp(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      userContextRoleIds: Array<string>,
      applicationId: string,
      organizationNameFilter: string | null = null,
      removeTenants?: boolean
    ): Promise<Omit<Organization, 'description' | 'classification'>[]> {
      const appOrganizationInList = this.appOrganizations.find(
        (app) => app.id === applicationId
      )
      // if we already have organizations for this app in appOrganizations return them
      if (appOrganizationInList && !organizationNameFilter) {
        return this.appOrganizations.find((app) => app.id === applicationId)
          ?.organizations
      }
      const response = await fetchRequest<ListOrganizationsByAppResponse>(
        LIST_ORGANIZATIONS_BY_APP,
        {
          userContextRoleIds,
          appId: applicationId,
          organizationNameFilter: organizationNameFilter ?? null,
          offset: 0,
          limit: 100,
        }
      )
      // we need to update this to {appId: string, organizations: Organization[]}
      // if this app hasn't been added yet add it to the array
      if (!this.appOrganizations.find((app) => app.id === applicationId)) {
        this.appOrganizations.push({
          id: applicationId,
          organizations: response?.data?.listOrganizationsByApp,
          total: response?.data?.pagination?.total,
        })
      } else {
        const thisApp = this.appOrganizations.find((app) => app.id === applicationId)
        // when we're adding application organizations let's make sure they don't already exist in the list

        thisApp.organizations = [
          ...thisApp.organizations,
          ...response?.data?.listOrganizationsByApp,
        ]
        // remove duplicates
        thisApp.organizations = thisApp.organizations.filter(
          (org, index, self) =>
            index === self.findIndex((o) => o.id === org.id && o.name === org.name)
        )
      }
      this.userAssignedOrganizations = response?.data?.listOrganizationsByApp

      return response?.data?.listOrganizationsByApp
    },
    async getOrganizationParentTree(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      userContextRoleIds: string[],
      organizationId: string
    ): Promise<Organization[]> {
      const response = await fetchRequest(LIST_ORGANIZATON_PARENT_TRAVERSAL, {
        userContextRoleIds,
        id: organizationId,
      })
      return response?.data?.listOrganizationParentTraversal
    },
    async getTenantClientAndVirtualTenant(org: any) {
      let tenantId, clientId, virtualTenantId
      // if org.classification is 'virtualTenant' 'tenant' or 'region' return it accordingly
      if (org.classsification === 'tenant') {
        tenantId = org.id
      }
      if (org.classification === 'client') {
        clientId = org.id
      }
      if (org.classification === 'virtualTenant' || org.classification === 'region') {
        virtualTenantId = org.id
      }
      if (org.parents) {
        const parentTree = await this.getOrganizationParentTree(
          typeof org === 'string' ? org : org.id
        )
        // find classification tenant and return as tenantId
        if (!tenantId) {
          tenantId = parentTree.find((org) => org.classification === 'tenant')?.id
        }
        if (!clientId) {
          clientId = parentTree.find((org) => org.classification === 'client')?.id
        }
        if (!virtualTenantId) {
          virtualTenantId = parentTree.find(
            (org) =>
              org.classification === 'virtualTenant' || org.classification === 'region'
          ).id
        }
      }
      return { tenant: tenantId, client: clientId, virtualTenant: virtualTenantId }
    },
    updateOrganization(organization: Partial<Organization>) {
      const index = this.organizations.findIndex((org) => org.id === organization.id)
      if (index !== -1) {
        this.organizations[index] = { ...this.organizations[index], ...organization }
      }
    },
    clearOrganizations() {
      this.organizations = []
      this.userAssignedOrganizations = []
    },
    async fetchApplicationsForOrganization(
      userContextRoleIds: string[],
      organizationId: string
    ) {
      const response = await fetchRequest(LIST_APPLICATIONS_FOR_ORGANIZATION, {
        userContextRoleIds,
        organizationId,
      })
      this.currentOrganization = {
        ...this.currentOrganization,
        available: response.data.listApplicationsForOrganization.available,
        enabled: response.data.listApplicationsForOrganization.enabled,
        inheritedDisabled:
          response.data.listApplicationsForOrganization.inheritedDisabled,
      }
      return response.data.listApplicationsForOrganization.available
    },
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

      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.currentOrganizationList = response.data.listUserAssignmentOrganizations.items
      this.organizationListPagination =
        response.data.listUserAssignmentOrganizations.pagination
      this.organizations = response.data.listUserAssignmentOrganizations.items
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

      this.currentOrganizationList = response.data.listUserAssignmentOrganizations.items
      this.organizationListPagination =
        response.data.listUserAssignmentOrganizations.pagination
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
      )

      this.sortField = field
      this.sortOrder = orderBy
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

      this.organizations.sort((a, b) => {
        if (a[sortBy] < b[sortBy]) return this.sortOrder === 'ASC' ? -1 : 1
        if (a[sortBy] > b[sortBy]) return this.sortOrder === 'ASC' ? 1 : -1

        return 0
      })
    },

    async setSearchTerm(searchTerm: string) {
      this.searchTerm = searchTerm
      const originalOrganizations = [...this.organizations]

      if (searchTerm) {
        this.currentOrganizationList = originalOrganizations.filter((org) =>
          org.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      } else {
        this.currentOrganizationList = this.organizations
      }
    },
    setSelectedApplicationId(id: string | null) {
      this.selectedApplicationId = id
    },
    setSelectedClassification(classification: string) {
      this.classificationFilter = classification
    },
    async enableApplicationForOrganization(
      userContextRoles: string[],
      organizationId: string,
      appId: string
    ) {
      try {
        await fetchRequest(mutations.ENABLE_APPLICATION_FOR_ORGANIZATION, {
          userContextRoles,
          organizationId,
          applicationId: appId,
        })
      } catch (error) {
        console.error('Error enabling application for organization:', error)
      }
    },
    async disableApplicationForOrganization(
      userContextRoles: string[],
      organizationId: string,
      appId: string
    ) {
      try {
        await fetchRequest(mutations.DISABLE_APPLICATION_FOR_ORGANIZATION, {
          userContextRoles,
          organizationId,
          applicationId: appId,
        })
      } catch (error) {
        console.error('Error disabling application for organization:', error)
      }
    },
    async fetchOrganizationRoles(organizationId: string) {
      const response = await fetchRequest(queries.LIST_ORGANIZATION_ROLES, {
        organizationId,
      })
      return response.data.listOrganizationRoles.items
    },
    async organizationHasUserForApp(
      userContextRoleIds: Array<string>,
      organizationId: string,
      appId: string
    ): Promise<boolean> {
      const response = await fetchRequest(queries.ORGANIZATION_HAS_USERS_FOR_APP, {
        userContextRoleIds,
        organizationId,
        appId,
      })
      return response.data.organizationHasUserForApp
    },
    async fetchOrganizationsByTenantAndApp(
      this: Store<
        'organizations',
        OrganizationsState,
        OrganizationsGetters,
        OrganizationsActions
      >,
      userContextRoleIds: Array<string>,
      tenantIds: Array<string>,
      appIds?: Array<string>,
      classificationFilters?: Array<string>,
      organizationNameFilter?: string,
      limit: number = 100,
      offset: number = 0,
      sortBy?: string,
      orderBy?: string
    ): Promise<Omit<Organization, 'description' | 'classification'>[]> {
      const response = await fetchRequest(queries.LIST_ORGANIZATIONS_BY_TENANT_AND_APP, {
        userContextRoleIds,
        tenantIds,
        appIds,
        classificationFilters,
        organizationNameFilter,
        limit,
        offset,
        sortBy,
        orderBy,
      })

      const fetchedOrganizations = response.data.listOrganizationsByTenantsAndApps.items
      const pagination = response.data.listOrganizationsByTenantsAndApps.pagination

      // Update appOrganizations
      appIds?.forEach((appId) => {
        const appOrganizationInList = this.appOrganizations.find(
          (app) => app.id === appId
        )

        if (!appOrganizationInList) {
          this.appOrganizations.push({
            id: appId,
            organizations: fetchedOrganizations,
            total: pagination?.total,
          })
        } else {
          appOrganizationInList.organizations = [
            ...appOrganizationInList.organizations,
            ...fetchedOrganizations,
          ]

          // Remove duplicates
          appOrganizationInList.organizations =
            appOrganizationInList.organizations.filter(
              (org, index, self) =>
                index === self.findIndex((o) => o.id === org.id && o.name === org.name)
            )
        }
      })

      // Update currentOrganizationList and pagination
      this.currentOrganizationList = fetchedOrganizations
      this.currentOrganizationListPagination = pagination

      return fetchedOrganizations
    },
    setCurrentOrganization(organization: any) {
      this.currentOrganization = {
        ...organization,
        resourceId: organization.resourceId,
      }
    },
    async fetchOrganizationById(id: string) {
      return await fetchRequest(ORGANIZATION_BY_ID, { id: id })
    },
    clearExclusionsOrganizationalTree() {
      this.exclusionsOrganizationalTree = []
    },
    setExclusionsOrganizationalTree(tree: Array<any>) {
      this.exclusionsOrganizationalTree = tree
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
