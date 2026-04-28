import { defineStore, Store } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import { Organization, Pagination, Tenant, TenantRow } from '@/common/types'
import { useAuthStore } from '@/store/auth'
import { mutations } from '@/graphql/mutations'

interface ListTenantResponse {
  data: {
    tenants: {
      items: TenantRow[]
      pagination: {
        total: number
        page: number
        pageCount: number
        perPage: number
      }
    }
  }
}

interface GetTenantByIdResponse {
  data: {
    tenant: Tenant
  }
}

interface listTenantOrganizations {
  data: {
    listTenantOrganizations: {
      items: Array<Omit<Organization, 'description'>>
    }
  }
}

export interface TenantForm {
  name: string
  displayName: string
  notificationName: string
  emailSenderAddress: string
  cognitoUserpoolId: string
  subdomain: string
  primaryColor?: string
  secondaryColor?: string
  logoUrl?: string
}

interface Application {
  id: number
  label: string
  icon: any
  added: boolean
}

interface TenantState {
  tenants: Array<TenantRow>
  currentTenantList: Array<TenantRow>
  virtualTenantList: Array<Omit<Organization, 'description'>>
  tenantListPagination: Pagination
  tenantListCurrentPage: number
  currentTenant: Tenant | null
  currentTenantId: string
  sortField: string
  sortOrder: string
  filter: string
  filterBy: string
  formData: TenantForm
  selectedApplications: Application[]
  isLoading: boolean
  error: string
  successMessage: string
}

type TenantGetters = {
  getTenants(state: TenantState): Array<TenantRow>
  getCurrentTenantList(state: TenantState): Array<TenantRow>
  getCurrentTenant(state: TenantState): Tenant | null
  getSortBy(state: TenantState): string
  getSortOrder(state: TenantState): string
  hasVirtualTenants(state: TenantState): boolean
}

interface TenantActions {
  initialFetchTenants(this: Store<'tenants', TenantState, TenantGetters, TenantActions>)

  fetchTenants(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    offset?: number,
    limit?: number,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>

  sortByField(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    field: string
  ): Promise<void>

  filterBySearch(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    filter: string,
    filterBy: string
  ): Promise<void>

  getTenantByTenantId(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    tenantId: string
  ): Promise<void>
  updatePageInformation(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>
  ): Promise<void>
  uploadLogo(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    file: File
  ): Promise<string>

  uploadFileToS3(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    presignedUrl: string,
    file: File
  ): Promise<void>

  createTenant(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    input: any
  ): Promise<{ tenantId: string }>

  setFormData(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    data: Partial<typeof this.formData>
  ): void

  setSelectedApplications(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    appIds: Application[]
  ): void

  clear(this: Store<'tenants', TenantState, TenantGetters, TenantActions>): void

  updateTenant(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    tenantId: string,
    tenantFormInput: any
  ): Promise<void>

  updatePageInformation(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    paginationDetails: Pagination
  ): Promise<void>

  uploadLogo(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    file: File
  ): Promise<string>

  uploadFileToS3(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    presignedUrl: string,
    file: File
  ): Promise<void>

  createTenant(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    input: any
  ): Promise<{ tenantId: string }>

  setFormData(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    data: Partial<typeof this.formData>
  ): void

  setSelectedApplications(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    appIds: Application[]
  ): void

  clear(this: Store<'tenants', TenantState, TenantGetters, TenantActions>): void

  updateTenant(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    tenantId: string,
    tenantFormInput: any
  ): Promise<void>

  getTenantOrganizations(
    this: Store<'tenants', TenantState, TenantGetters, TenantActions>,
    tenantId: string,
    offset?: number,
    limit?: number,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  )
}

export interface TenantForm {
  name: string
  displayName: string
  notificationName: string
  emailSenderAddress: string
  cognitoUserpoolId: string
  subdomain: string
  primaryColor?: string
  secondaryColor?: string
  logoUrl?: string
}
interface Application {
  id: number
  label: string
  icon: any
  added: boolean
}

export const useTenantsStore = defineStore<
  'tenants',
  TenantState,
  TenantGetters,
  TenantActions
>('tenants', {
  state: () => ({
    tenants: [],
    currentTenantList: [],
    virtualTenantList: [],
    currentTenant: null,
    sortField: 'name',
    sortOrder: 'ASC',
    tenantListPagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as Pagination,
    tenantListCurrentPage: 1,
    currentTenantId: '',
    filter: '',
    filterBy: '',
    formData: {
      name: '',
      displayName: '',
      notificationName: '',
      emailSenderAddress: '',
      cognitoUserpoolId: '',
      subdomain: '',
      logoUrl: '',
    } as TenantForm,
    selectedApplications: [] as Application[], // store app IDs
    isLoading: false,
    error: '',
    successMessage: '',
  }),
  getters: {
    getTenants: (state) => state.tenants,
    getCurrentTenant: (state) => state.currentTenant,
    getCurrentTenantList: (state) => {
      // return the current user list based on the current page and perPage
      const start =
        (state.tenantListPagination.page - 1) * state.tenantListPagination.perPage
      const end = start + state.tenantListPagination.perPage
      return state.currentTenantList.slice(start, end)
    },
    getSortBy: (state) => state.sortField,
    getSortOrder: (state) => state.sortOrder,
    getVirtualTenantList: (state) => state.virtualTenantList,
    hasVirtualTenants: (state) => !!state.currentTenant?.virtualTenant,
  },
  actions: {
    async initialFetchTenants() {
      await this.fetchTenants()
      this.tenants = this.currentTenantList
    },

    async fetchTenants(
      offset: number = 0,
      limit: number = 100,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<ListTenantResponse>(queries.GET_TENANT_LIST, {
        offset: offset,
        limit: this.tenantListPagination?.perPage ?? limit,
        sortBy: sortBy ? sortBy : this.sortField,
        orderBy: orderBy ? orderBy : this.sortOrder,
        filter: filter !== undefined ? filter : this.filter,
        filterBy: filterBy !== undefined ? filterBy : this.filterBy ? this.filterBy : 'name',
      })
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.currentTenantList = response.data.tenants.items
      this.tenantListPagination = response.data.tenants.pagination
    },

    async sortByField(field: string) {
      const orderBy =
        this.sortField === field && this.sortOrder === 'ASC' ? 'DESC' : 'ASC'

      await this.fetchTenants(
        0,
        this.tenantListPagination.perPage,
        field,
        orderBy,
        this.filter,
        this.filterBy
      )

      this.sortField = field
      this.sortOrder = orderBy
    },

    async filterBySearch(filter: string, filterBy: string) {
      this.filter = filter
      this.filterBy = filterBy

      // we need to refetch users with the new filter
      await this.fetchTenants(
        0,
        this.tenantListPagination.perPage,
        this.sortField,
        this.sortOrder,
        filter,
        filterBy
      )
    },

    async updatePageInformation() {
      const response = await fetchRequest(queries.GET_TENANT_LIST, {
        offset: this.tenantListPagination.page - 1,
        limit: this.tenantListPagination.perPage,
        sortBy: this.sortField,
        orderBy: this.sortOrder,
        filter: this.filter || null,
        filterBy: this.filterBy || null,
      })

      this.currentTenantList = response.data.tenants.items
      this.tenantListPagination = response.data.tenants.pagination
    },

    async getTenantByTenantId(tenantId: string) {
      const response = await fetchRequest<GetTenantByIdResponse>(
        queries.GET_TENANT_BY_ID,
        {
          tenantId,
        }
      )

      this.currentTenant = response.data.tenant
      this.currentTenantId = tenantId
    },

    async uploadLogo(file: File) {
      try {
        this.isLoading = true
        this.error = ''

        const accessToken = useAuthStore().getAccessToken
        const apiDomain = import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN

        const res = await fetch(`${apiDomain}/tenants/logo`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`, // if needed
          },
          body: JSON.stringify({ tenantLogoKey: file.name }),
        })

        if (!res.ok) throw new Error('Failed to get presigned URL')

        const { presignedUrl } = await res.json()
        this.uploadFileToS3(presignedUrl, file)
        const publicUrl = presignedUrl.split('?')[0]
        this.formData.logoUrl = publicUrl

        return presignedUrl
      } catch (err: any) {
        this.error = err.message || 'Upload failed'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    async uploadFileToS3(presignedUrl: string, file: File) {
      try {
        const mimeType = file.type
        const response = await fetch(presignedUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': mimeType,
            'Access-Control-Allow-Origin': '*',
          },
        })

        if (!response.ok) {
          throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
        }

      } catch (error) {
        console.error('Error uploading file:', error)
      }
    },

    async createTenant(input: any) {
      try {
        this.isLoading = true
        this.error = ''
        this.successMessage = ''

        const response = await fetchRequest(mutations.CREATE_TENANT, { input })
        return { tenantId: '12345' } // Replace with actual logic later
      } catch (err: any) {
        this.error = err.message || 'Failed to create tenant'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    setFormData(data: Partial<typeof this.formData>) {
      this.formData = { ...this.formData, ...data }
    },

    setSelectedApplications(appIds: Application[]) {
      this.selectedApplications = appIds
    },

    clear() {
      this.formData = {
        name: '',
        displayName: '',
        notificationName: '',
        emailSenderAddress: '',
        cognitoUserpoolId: '',
        subdomain: '',
        logoUrl: '',
      }
      this.selectedApplications = []
    },
    async updateTenant(tenantId: string, tenantFormInput: any) {
      const response = await fetchRequest(mutations.UPDATE_TENANT, {
        id: tenantId,
        input: tenantFormInput,
      })
      if (response?.data?.updateTenant?.id) {
        this.currentTenant = {
          ...this.currentTenant,
          displayName: response.data.updateTenant.displayName,
          emailSenderAddress: response.data.updateTenant.emailSenderAddress,
          subdomain: response.data.updateTenant.subdomain,
        }
      } else {
        console.error('Failed to update tenant')
      }
    },

    async getTenantOrganizations(
      tenantId: string,
      offset: number = 0,
      limit: number = 100,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<listTenantOrganizations>(
        queries.LIST_TENANT_ORGANIZATIONS,
        {
          tenantId,
          offset: offset,
          limit: limit,
          sortBy: sortBy ? sortBy : 'name',
          orderBy: orderBy ? orderBy : 'ASC',
          filter: filter || null,
          filterBy: filterBy || null,
        }
      )

      const organizations = response.data.listTenantOrganizations.items

      if (organizations.length > 0) {
        const organizationIds = organizations.map((org) => org.id)
        const childrenResponse = await fetchRequest(queries.LIST_CHILD_ORGANIZATIONS, {
          ids: organizationIds,
          sortBy: 'name',
          orderBy: 'ASC',
          filter: null,
          filterBy: null,
        })

        const childrenMap = new Map()
        if (childrenResponse.data.listChildOrganizations) {
          childrenResponse.data.listChildOrganizations.forEach((orgWithChildren: any) => {
            childrenMap.set(orgWithChildren.id, orgWithChildren.children || [])
          })
        }

        organizations.forEach((org: any) => {
          org.children = childrenMap.get(org.id) || []
        })
      }

      this.virtualTenantList = organizations
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
