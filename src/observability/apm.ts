import { init as initApm } from '@elastic/apm-rum'

// Track if APM has been initialized to prevent double initialization
let isAPMInitialized = false

/**
 * Determines the current environment based on the hostname or environment variables
 */
const getEnvironment = (): string => {
  // Check if we're in a specific environment based on hostname
  const hostname = window.location.hostname

  if (hostname.includes('localhost') || hostname.includes('127.0.0.1')) {
    return 'local'
  }

  if (hostname.includes('dev.')) {
    return 'development'
  }

  if (hostname.includes('staging.')) {
    return 'staging'
  }

  // Default to production for production domains
  return 'production'
}

/**
 * Initializes Elastic APM for Real User Monitoring (RUM)
 * This should be called as early as possible in the application lifecycle
 */
export const initializeAPM = (): void => {
  // Prevent double initialization
  if (isAPMInitialized) {
    console.log('APM already initialized, skipping...')
    return
  }

  // Get configuration from environment variables
  const observeToken = import.meta.env.VITE_APP_OBSERVE_TOKEN
  const serverUrl = import.meta.env.VITE_APP_APM_SERVER_URL
  const serviceName = import.meta.env.VITE_APP_APM_SERVICE_NAME
  const apmEnabled = import.meta.env.VITE_APP_APM_ENABLED !== 'false' // default true

  const environment = getEnvironment()

  // Disable APM in local environment or if explicitly disabled
  if (environment === 'local' || !apmEnabled) {
    console.warn(
      'APM is disabled in local environment or by configuration. Skipping initialization.'
    )
    return
  }

  // Only initialize APM if all required configuration is present
  if (!observeToken || !serverUrl || !serviceName) {
    console.warn('APM configuration incomplete. Skipping APM initialization.', {
      hasToken: !!observeToken,
      hasServerUrl: !!serverUrl,
      hasServiceName: !!serviceName,
    })
    return
  }

  try {
    const apmAgent = initApm({
      // Service configuration
      serviceName,
      environment,

      // Server configuration
      serverUrl,
      serverUrlPrefix: `?environment=${environment}&serviceName=${serviceName}`,

      // Monitoring configuration
      breakdownMetrics: true,
      distributedTracingOrigins: [/^https:\/\/api\.identity.*/],

      // @ts-ignore
      distributedTracingHeaderName: 'X-Observe-Rum-Id',
      //@ts-ignore
      session: true,

      propagateTracestate: true,

      // API configuration
      apiVersion: 2,

      // Logging configuration
      logLevel: environment === 'production' ? 'error' : 'warn',

      // Custom request configuration for authentication
      apmRequest({ xhr }) {
        xhr.setRequestHeader('Authorization', `Bearer ${observeToken}`)
        return true
      },
    })

    console.log(`APM initialized successfully for environment: ${environment}`)

    // Mark as initialized
    isAPMInitialized = true

    // Set user context if available (can be enhanced later with actual user data)
    apmAgent.setUserContext({
      id: 'anonymous',
      username: 'anonymous',
    })

    // Set custom context
    apmAgent.setCustomContext({
      application: 'asure-identity-management-ui',
      version: '0.1.0',
      environment,
    })
  } catch (error) {
    console.error('Failed to initialize APM:', error)
  }
}

/**
 * Gets the current APM agent instance if available
 */
export const getAPMAgent = (): any => {
  try {
    // Use dynamic import to avoid issues if APM is not initialized
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const apmModule = require('@elastic/apm-rum')
    return apmModule.getAgent ? apmModule.getAgent() : apmModule.default?.getAgent?.()
  } catch (error) {
    console.warn('APM agent not available:', error)
    return null
  }
}

/**
 * Utility function to add custom labels to the current transaction
 */
export const addAPMLabels = (labels: Record<string, string | number | boolean>): void => {
  try {
    const agent = getAPMAgent()
    if (agent) {
      agent.addLabels(labels)
    }
  } catch (error) {
    console.warn('Failed to add APM labels:', error)
  }
}

/**
 * Utility function to set user context in APM
 */
export const setAPMUserContext = (userContext: {
  id?: string
  username?: string
  email?: string
}): void => {
  try {
    const agent = getAPMAgent()
    if (agent) {
      agent.setUserContext(userContext)
    }
  } catch (error) {
    console.warn('Failed to set APM user context:', error)
  }
}

/**
 * Utility function to capture custom errors in APM
 */
export const captureAPMError = (error: Error, context?: Record<string, any>): void => {
  try {
    const agent = getAPMAgent()
    if (agent) {
      if (context) {
        agent.setCustomContext(context)
      }
      agent.captureError(error)
    }
  } catch (apmError) {
    console.warn('Failed to capture error in APM:', apmError)
  }
}
