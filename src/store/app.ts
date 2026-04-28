import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'

export const useAppStore = defineStore('app', {
  state: () => ({
    errors: [] as Array<{ name: string; message: string }>,
    loading: false,
    successMessage: '' as string,
    hasVirtualTenants: false,
    saving: false,
    ignoreBeforeUnload: false,
    message: '' as string,
    redirectPage: '' as string,
  }),
  getters: {
    hasErrors: (state) => state.errors.length > 0,
    errorCount: (state) => state.errors.length,
    isLoading: (state) => state.loading,
    isIgnoreBeforeUnload: (state) => state.ignoreBeforeUnload,
    ifHasVirtualTenants: (state) => state.hasVirtualTenants,
    isSaving: (state) => state.saving,
  },
  actions: {
    addError(error: { name: string; message: string }) {
      this.errors.push(error)

      this.setLoading(false)
    },
    clearErrors() {
      this.errors = []
    },
    setLoading(loading: boolean, message?: string) {
      this.loading = loading
      this.message = message ? message : 'Loading...'
    },
    setIgnoreBeforeUnload(ignore: boolean) {
      this.ignoreBeforeUnload = ignore
    },
    setSaving(saving: boolean, message?: string) {
      this.saving = saving
      this.message = message ? message : 'Saving...'
    },
    addSuccess(message: string) {
      // This method can be used to handle success messages
      this.successMessage = message
    },
    async doesTenantHaveVirtualTenants(tenantId: string) {
      try {
        const response = await fetchRequest(queries.LIST_CHILD_ORGANIZATIONS, {
          ids: [tenantId],
          filter: 'virtualTenant',
          filterBy: 'classification',
        })
        this.hasVirtualTenants =
          response.data.listChildOrganizations[0].children.length > 0
      } catch (error) {
        console.error('Error checking virtual tenants:', error)
        return false
      }
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
