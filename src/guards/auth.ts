import { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import { useAsureIdentity } from '@/composables/asure-identity'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { useAppStore } from '@/store/app'

export async function authGuard(
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
): Promise<void> {
  const { getUser, signIn } = useAsureIdentity()
  const allowedPaths = ['callback', 'signin', 'signout', 'home', 'user']
  const appStore = useAppStore()

  // Allow access to the callback route without authentication checks
  if (to.path === '/callback') {
    return next()
  }

  // Check if the route requires authentication
  if (to.meta.authRequired) {
    try {
      const user = await getUser()
      if (user && !user.expired) {
        // Feature flag check (skip for allowedPaths)
        const isAllowedPath = allowedPaths.some((path) => to.path.includes(path))
        if (!isAllowedPath) {
          const vendorFeatureFlagsStore = useVendorFeatureFlags()
          const featureFlag: string = to.meta.featureFlag?.toString()
          if (
            featureFlag &&
            vendorFeatureFlagsStore.isFeatureEnabled(featureFlag) !== 'on'
          ) {
            return next({ name: 'Home' })
          }
        }
        return next()
      } else {
        // Save intended destination before redirecting to sign-in
        if (to.fullPath && to.fullPath !== '/callback' && to.fullPath !== '/signin') {
          appStore.redirectPage = to.fullPath
        }
        await signIn()
      }
    } catch (error) {
      // Save intended destination before redirecting to sign-in on error
      if (to.fullPath && to.fullPath !== '/callback' && to.fullPath !== '/signin') {
        appStore.redirectPage = to.fullPath
      }
      await signIn()
    }
  } else {
    return next() // Allow access if auth is not required
  }
}
