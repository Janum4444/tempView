import { defineStore } from 'pinia'
import { fetchRegularRequest } from '@/graphql/requests'
import { Migration, MigrationInput } from '@/common/types'
import { useAppStore } from '@/store/app'

export const useJitStore = defineStore('jit', {
  state: () => ({
    migrations: [] as Array<any>,
    currentMigrationList: [] as Array<any>,
    groupByTenantMigration: {} as Record<string, any[]>,
    currentGroupByTenantMigration: {} as Record<string, any[]>,
    migrationSummary: null as any,
    applications: [] as Array<any>,
    migrationLinks: {} as any,
  }),
  getters: {
    getMigrations: (state) => {
      if (!state.migrations) {
        return null
      }
      return state.migrations
    },
    getCurrentMigrationList: (state) => {
      // return the current migration list based on the current page and perPage
      return state.currentMigrationList
        ? state.currentMigrationList.slice(0, 10) // assuming you want to limit to 10 items
        : []
    },
    getGroupByTenantMigration: (state) => {
      return state.groupByTenantMigration || {}
    },
    getCurrentGroupByTenantMigration: (state) => {
      return state.currentGroupByTenantMigration || {}
    },
    migrationsForTenant: (state) => (tenantId: string) => {
      // return true or false if there are migrations for the given tenantId
      return state.migrations.some((migration) => migration.tenantId === tenantId)
    },
    getMigrationApplications: (state) =>
      state.applications.sort((a, b) => {
        const nameA = a.externalClientApplicationName.toUpperCase()
        const nameB = b.externalClientApplicationName.toUpperCase()
        if (nameA < nameB) {
          return -1
        }
        if (nameA > nameB) {
          return 1
        }
        return 0
      }) || [],
    hasNext: (state) => !!state.migrationLinks?.next,
    hasPrev: (state) => !!state.migrationLinks?.previous,
    getMigrationSummary: (state) =>
      state.migrationSummary || {
        startingToday: 0,
        endingToday: 0,
        inProgress: 0,
        complete: 0,
      },
  },
  actions: {
    async fetchMigrations(tenantId: string) {
      const appStore = useAppStore()
      try {
        const migrations = await fetchRegularRequest(
          `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/jit/migrations`
        )
        this.migrations = migrations.results
        this.currentMigrationList = migrations.results
        this.migrationSummary = migrations.summary
        this.migrationLinks = migrations.links
      } catch (error) {
        console.error('Error fetching migrations:', error)
      } finally {
        appStore.setLoading(false) // Ensure loading is set to false even on error
      }
    },

    groupDataByTenant(data: any[]) {
      return data.reduce((acc, item) => {
        const tenantId = item.tenantCompanyId // Group by tenantCompanyId
        if (!acc[tenantId]) {
          acc[tenantId] = []
        }
        acc[tenantId].push(item)
        return acc
      }, {} as Record<string, any[]>) // Initialize as an empty object
    },
    async fetchJitApplications() {
      let results: any[] = []
      // fetch first page
      const response = await fetchRegularRequest(
        `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/jit/applications`
      )
      // include first page results if present
      if (response && Array.isArray(response.results)) {
        results = [...results, ...response.results]
      }

      // loop over subsequent pages while links.next exists
      let next = response.links?.next
      while (next) {
        const moreApps = await fetchRegularRequest(
          `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}${next}`
        )
        if (moreApps && Array.isArray(moreApps.results)) {
          results = [...results, ...moreApps.results]
        }
        next = moreApps.links?.next
      }

      // reduce to unique clientApplicationId, falling back to externalClientApplicationId
      const uniqueApps = results.reduce((acc: any[], app: any) => {
        const id = app.clientApplicationId || app.externalClientApplicationId
        if (
          !acc.some(
            (a) => (a.clientApplicationId || a.externalClientApplicationId) === id
          )
        ) {
          acc.push(app)
        }
        return acc
      }, [])

      this.applications = [...uniqueApps]
    },
    async fetchMoreMigrations() {
      if (this.migrationLinks.next) {
        const moreMigrations = await fetchRegularRequest(
          `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}${
            this.migrationLinks.next
          }&limit=10`
        )
        this.migrations = [...this.migrations, ...moreMigrations.results]
        this.currentMigrationList = [
          ...this.currentMigrationList,
          ...moreMigrations.results,
        ]
        this.migrationLinks = moreMigrations.links
      }
    },
    async createMigration(migrationInput: MigrationInput) {
      const newMigration = await fetchRegularRequest(
        `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/jit/migrations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(migrationInput),
        }
      )
      if (newMigration.id) {
        this.migrations.unshift(newMigration)
        this.currentMigrationList = this.migrations
      }
      return newMigration
    },
    async updateMigration(id: string, migrationInput: MigrationInput) {
      const updatedMigration = await fetchRegularRequest(
        `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/jit/migrations/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(migrationInput),
        }
      )
      const index = this.migrations.findIndex((mig) => mig.id === id)
      if (index !== -1) {
        this.migrations[index] = { id: id, ...migrationInput }
        this.currentMigrationList = this.migrations
      }
      return updatedMigration
    },
    async fetchMigrationsByApplicationId(id: string) {
      const migrations = await fetchRegularRequest(
        `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/jit/migrations/${id}`
      )
      this.migrationLinks = migrations.links || {}
      this.migrations = migrations.results
      this.migrationSummary = migrations.summary
      this.currentMigrationList = migrations.results
      return migrations.results
    },
    async checkOriginUriExists(
      originUri: string,
      applicationId: string,
      tenantId: string
    ) {
      const response = await fetchRegularRequest(
        `${
          import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
        }/jit/origins?applicationId=${applicationId}&tenantId=${tenantId}`,
        {
          method: 'GET',
        }
      )
      // does originUri exist in response.orgins
      if (!response || !response.origins) {
        return false
      }
      const exists = response.origins.some((origin) => origin === originUri)
      return exists
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
