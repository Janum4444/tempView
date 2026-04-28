/// <reference types="vite/client" />
import { useAppStore } from '@/store/app'
import { useAuthStore } from '@/store/auth'
import { useAsureIdentity } from '@/composables/asure-identity'

interface ImportMetaEnv {
  readonly VITE_APP_ASURE_IDENTITY_DOMAIN: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Export these functions to make them mockable in tests
export const getAuthToken = () => useAuthStore().getAccessToken
export const getApiDomain = () => import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN
export const getErrorHandler = () => useAppStore()

// set up fetch request to graphql server that takes query or mutation and variables
export interface FetchRequestOptions {
  // If provided, called with the parsed GraphQL response. Should return
  // true to suppress the GraphQL error handling for this response.
  suppressGraphQLError?: (response: any) => boolean
}

export const fetchRequest = async <T = any>(
  query: string,
  variables?: any,
  successMessage?: string,
  options?: FetchRequestOptions
): Promise<T> => {
  try {
    // get token from auth store
    const accessToken = getAuthToken()

    if (!accessToken) {
      const error = new Error('User is not authenticated')
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      const { signOut } = useAsureIdentity()
      await signOut()
      throw error
    }

    // check if accessToken is expired
    const authStore = useAuthStore()
    const isExpired = authStore.isTokenExpired
    if (isExpired) {
      const error = new Error('Access token is expired')
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'Access token is expired',
      })
      const { signOut } = useAsureIdentity()
      await signOut()
      throw error
    }

    const url = getApiDomain() + '/graphql'
    let response: Response

    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ query, variables }),
      })
    } catch (networkError) {
      const error = new Error(`Network error: ${networkError.message}`)
      getErrorHandler().addError({
        name: 'Network Error',
        message: 'Failed to connect to server',
      })
      throw error
    }

    // Check HTTP status before trying to parse JSON
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`

      // Try to get more detailed error from response body
      try {
        const errorText = await response.text()
        if (errorText) {
          try {
            const errorData = JSON.parse(errorText)
            errorMessage = errorData.message || errorData.error || errorMessage
          } catch {
            // If it's not JSON, use the text as is
            errorMessage =
              errorText.length > 200 ? errorText.substring(0, 200) + '...' : errorText
          }
        }
      } catch {
        // If we can't read the response body, use the default message
      }

      const error = new Error(errorMessage)
      getErrorHandler().addError({
        name: `HTTP ${response.status} Error`,
        message: errorMessage,
      })
      throw error
    }

    let data: any
    try {
      data = await response.json()
    } catch (parseError) {
      const error = new Error('Failed to parse server response')
      getErrorHandler().addError({
        name: 'Parse Error',
        message: 'Server returned invalid JSON response',
      })
      throw error
    }

    // Handle GraphQL errors (these come with 200 status but have errors field)
    if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      // Allow caller to opt out of treating this as an error
      if (options && typeof options.suppressGraphQLError === 'function') {
        try {
          const shouldSuppress = options.suppressGraphQLError(data)
          if (shouldSuppress) {
            return { ...data, errors: data.errors } as T
          }
        } catch (e) {
          // If the predicate fails, fall through to normal error handling
        }
      }

      const graphqlError = data.errors[0]
      const errorMessage = graphqlError.message || 'GraphQL query failed'

      const error = new Error(errorMessage)
      getErrorHandler().addError({
        name: 'GraphQL Error',
        message: errorMessage,
      })

      // For GraphQL errors, we might still want to return the data if it exists
      // but we'll include the errors in the response
      return { ...data, errors: data.errors } as T
    }

    // Success case
    if (successMessage) {
      useAppStore().addSuccess(successMessage)
    }

    return data as T
  } catch (error) {
    // Re-throw the error if it's already been handled above
    if (error instanceof Error) {
      throw error
    }

    // Handle any unexpected errors
    const unexpectedError = new Error('An unexpected error occurred during the request')
    getErrorHandler().addError({
      name: 'Unexpected Error',
      message: error?.message || 'An unexpected error occurred during the request',
    })
    throw unexpectedError
  }
}

// export a regular endpoint fetch request
export const fetchRegularRequest = async <T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  try {
    const accessToken = getAuthToken()
    if (!accessToken) {
      const error = new Error('User is not authenticated')
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      throw error
    }

    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
      accept: 'application/vnd.identity.v2+json',
    }

    const response = await fetch(url, { credentials: 'include', ...options }).catch(
      (networkError) => {
        const error = new Error(`Network error: ${networkError.message}`)
        getErrorHandler().addError({
          name: 'Network Error',
          message: 'Failed to connect to server',
        })
        throw error
      }
    )

    if (response.status > 400) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`

      // Try to get more detailed error from response body
      try {
        const errorText = await response.text()
        if (errorText) {
          try {
            const errorData = JSON.parse(errorText)
            errorMessage = errorData.message || errorData.error || errorMessage
          } catch {
            // If it's not JSON, use the text as is
            errorMessage =
              errorText.length > 200 ? errorText.substring(0, 200) + '...' : errorText
          }
        }
      } catch {
        // If we can't read the response body, use the default message
      }

      const error = new Error(errorMessage)
      getErrorHandler().addError({
        name: `HTTP ${response.status} Error`,
        message: errorMessage,
      })
      throw error
    }

    const data = await response.json().catch((parseError) => {
      const error = new Error('Failed to parse server response')
      getErrorHandler().addError({
        name: 'Parse Error',
        message: 'Server returned invalid JSON response',
      })
      throw error
    })

    return data as T
  } catch (error) {
    // Re-throw if it's already a handled error
    if (error instanceof Error) {
      throw error
    }

    // Handle unexpected errors
    const unexpectedError = new Error('An unexpected error occurred')
    getErrorHandler().addError({
      name: 'Unexpected Error',
      message: error?.message || 'An unexpected error occurred',
    })
    throw unexpectedError
  }
}
