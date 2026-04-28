import { defineStore } from 'pinia'
import { useAuthStore } from './auth'
import { client, updateSplitClientKey } from '@/composables/split-factory'
import { FeatureFlags, UserFeatureFlags } from '@/common/FeatureFlags'
import { useAppStore } from '@/store/app' // Add this import

// this is a vendor feature flag store that can be updated to use any feature flagging service

export const useVendorFeatureFlags = defineStore('vendorFeatureFlags', {
  state: () => {
    return {
      flags: {},
      isReady: false,
    }
  },
  actions: {
    async setFeatureFlags() {
      const appStore = useAppStore() // Add this line
      try {
        const authStore = useAuthStore()
        const tenantId = authStore.getTenantId
        const userId = authStore.getAsureUserId
        let treatment = {}

        // Set tenant-based flags
        if (tenantId) {
          await updateSplitClientKey(tenantId)
          await client.ready()
          const features = Object.values(FeatureFlags)
          if (features.length > 0) {
            const tenantTreatments = await client.getTreatments(features)
            Object.assign(treatment, tenantTreatments)
          }
        }

        // Set user-based flags
        if (userId && Object.keys(UserFeatureFlags).length > 0) {
          await updateSplitClientKey(userId)
          await client.ready()
          Object.keys(UserFeatureFlags).forEach((feature) => {
            const flagKey = UserFeatureFlags[feature]
            const singleTreatment = client.getTreatment(flagKey)
            treatment[flagKey] = singleTreatment
          })
        }

        // Set store state after all treatments are fetched
        this.flags = treatment
        this.isReady = true
        appStore.setLoading(false) // Set loading to false on success
      } catch (error) {
        // Prevent infinite loop by marking as not ready and clearing flags
        this.flags = {}
        this.isReady = false
        appStore.setLoading(false) // Set loading to false on error
        // Optionally log or handle error globally
        // console.error('Failed to set feature flags:', error)
      }
    },
    clearFeatureFlags() {
      this.flags = {}
      this.isReady = false
    },
  },
  getters: {
    isFeatureEnabled: (state) => (feature: string) => {
      return state.flags[feature]
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
