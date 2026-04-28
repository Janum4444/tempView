import { UserManager, WebStorageStateStore, User, Log } from 'oidc-client-ts'
import { ref } from 'vue'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
Log.setLogger(console)

// Env config
const ASURE_IDENTITY_DOMAIN = import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
const APP_CLIENT_ID = import.meta.env.VITE_APP_CLIENT_ID
const REDIRECT_URL =
  import.meta.url.indexOf('localhost') > -1
    ? 'https://localhost:3006'
    : import.meta.env.VITE_APP_BRANCH_NAME != 'main'
    ? import.meta.env.VITE_APP_BRANCH_NAME != undefined
      ? `https://${import.meta.env.VITE_APP_BRANCH_NAME}.${import.meta.env.VITE_APP_URL}`
      : `https://admin.${import.meta.env.VITE_APP_URL}`
    : `https://admin.${import.meta.env.VITE_APP_URL}`

export function useAsureIdentity() {
  const currentUser = ref<User | null>(null)
  let refreshTimer: ReturnType<typeof setTimeout> | null = null

  const userMgr = new UserManager({
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    authority: ASURE_IDENTITY_DOMAIN,
    client_id: APP_CLIENT_ID,
    redirect_uri: `${REDIRECT_URL}/callback`,
    response_type: 'code',
    scope: 'openid',
    post_logout_redirect_uri: `${REDIRECT_URL}/`,
    filterProtocolClaims: true,
    fetchRequestCredentials: 'include',
    metadata: {
      issuer: ASURE_IDENTITY_DOMAIN,
      authorization_endpoint: `${ASURE_IDENTITY_DOMAIN}/oauth2/authorize`,
      token_endpoint: `${ASURE_IDENTITY_DOMAIN}/oauth2/token`,
      userinfo_endpoint: `${ASURE_IDENTITY_DOMAIN}/oauth2/userinfo`,
      jwks_uri: `${ASURE_IDENTITY_DOMAIN}/oauth2/jwks`,
      end_session_endpoint: `${ASURE_IDENTITY_DOMAIN}/oidc/logout`,
    },
    metadataUrl: `${ASURE_IDENTITY_DOMAIN}/oauth2/token/.well-known/openid-configuration`,
  })

  const getUser = async (): Promise<User | null> => {
    const user = await userMgr.getUser()

    currentUser.value = user
    return user
  }

  const isTokenExpired = (user: User): boolean => {
    if (!user.expires_at) return true
    const now = Math.floor(Date.now() / 1000)
    return user.expires_at < now
  }

  const isTokenExpiring = (user: User): boolean => {
    if (!user.expires_at) return true
    const now = Math.floor(Date.now() / 1000)
    const timeLeft = user.expires_at - now
    return timeLeft <= 60 // returns true If expires in <= 1 min
  }

  const scheduleTokenRefresh = (user: User) => {
    if (refreshTimer) clearTimeout(refreshTimer)
    const now = Math.floor(Date.now() / 1000)
    const expiresIn = user.expires_at! - now
    const refreshIn = Math.max(expiresIn - 60, 0)

    refreshTimer = setTimeout(async () => {
      await refreshAccessToken()
    }, refreshIn * 1000)
  }

  const refreshAccessToken = async (): Promise<void> => {
    try {
      const user = await userMgr.signinSilent()
      currentUser.value = user
      const authStore = useAuthStore()
      authStore.setAuthenticatedUser(user)
      if (user) {
        await authStore.getUserInfo()
        refreshTimer = null
        scheduleTokenRefresh(user)
      }
    } catch (error) {
      console.error('Silent token refresh failed:', error)
      // Set a global error state for App.vue to handle
      const appStore = useAppStore()
      appStore.addError({
        name: 'SessionExpired',
        message: 'Your session has expired. Please log in again to continue.',
      })
      await signOut()
    }
  }

  const signIn = (): Promise<void> => userMgr.signinRedirect()

  const signOut = async (): Promise<void> => {
    if (refreshTimer) clearTimeout(refreshTimer)

    const user = await userMgr.getUser()
    const idToken = user?.id_token
    const clientId = userMgr.settings.client_id
    const returnTo = userMgr.settings.post_logout_redirect_uri

    const params: Record<string, string> = {
      returnTo: returnTo,
      client_id: clientId,
    }

    if (idToken) {
      params.id_token_hint = idToken
    }
    window.sessionStorage.clear()
    // Perform signout redirect with extra query params
    await userMgr.signoutRedirect({
      id_token_hint: idToken,
    })
  }

  const signinRedirectCallback = async (): Promise<User> => {
    const user = await userMgr.signinRedirectCallback()
    currentUser.value = user
    const authStore = useAuthStore()
    authStore.setAuthenticatedUser(user)
    if (user) {
      await authStore.getUserInfo()
    }

    return user
  }

  // Load session on startup
  getUser().then(async (user) => {
    if (user) {
      if (isTokenExpired(user)) {
        await refreshAccessToken()
      } else if (isTokenExpiring(user)) {
        await refreshAccessToken()
      } else {
        scheduleTokenRefresh(user)
      }
    }
  })

  return {
    currentUser,
    getUser,
    signIn,
    signOut,
    signinRedirectCallback,
    getAccessToken: () => currentUser.value?.access_token || null,
    refreshAccessToken,
  }
}
