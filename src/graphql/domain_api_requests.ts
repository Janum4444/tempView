/// <reference types="vite/client" />
import { useAppStore } from '@/store/app'
import { useAuthStore } from '@/store/auth'
import { useOrganizationsStore } from '@/store/organizations'
import { useApplicationStore } from '@/store/applications'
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

// export a regular endpoint fetch request
export const getRoles = async <T = any>(
  applicationId: string,
  organizations: Array<any>,
  options: RequestInit = {}
): Promise<T> => {
  try {
    // for each organization in organizationIds get parent tree and return all client
    const orgGroups: Array<{ key: string; orgs: any[]; tenant: string }> = []
    // Build stable groups synchronously so groups are populated deterministically
    for (const org of organizations || []) {
      const clientId = org?.parents?.find((p) => p.classification === 'client')?.id || ''
      const virtualTenantId =
        org.classification === 'virtualTenant'
          ? org.id
          : org?.parents?.find(
              (p) => p.classification === 'virtualTenant' || p.classification === 'region'
            )?.id || ''
      const tenant =
        org?.parents?.find((p) => p.classification === 'tenant')?.id ||
        useAuthStore().getTenantId ||
        ''

      const orgGroupKey = `${clientId || ''}:${virtualTenantId || ''}`
      const existingGroup = orgGroups.find((group) => group.key === orgGroupKey)
      if (existingGroup) {
        existingGroup.orgs.push(org)
      } else {
        orgGroups.push({
          key: orgGroupKey,
          orgs: [org],
          tenant,
        })
      }
    }
    const applicationClientID =
      useApplicationStore().getApplicationClientIdById(applicationId)
    // Fetch roles for each orgGroup (client/virtualTenant pair) in parallel
    const url = `${
      import.meta.env.VITE_APP_DOMAIN_API_URL
    }/applications/${applicationClientID}/roles`
    const accessToken = getAuthToken()
    if (!accessToken) {
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      throw new Error('User is not authenticated')
    }

    const fetchRolesForGroup = async (group: {
      key: string
      orgs: Array<any>
      tenant: string
    }) => {
      // Extract clientId and virtualTenantId from the group key
      const [clientId = '', virtualTenantId = ''] = group.key.split(':')
      const tenant = group.tenant || useAuthStore().getTenantId
      const headers = {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-asure-tenant-id': virtualTenantId
          ? `${tenant}:${virtualTenantId}`
          : tenant || '',
        applicationId: applicationClientID,
        // include client header only when present
        ...(clientId ? { 'x-asure-client-id': clientId } : {}),
      }
      const organizationIds = group.orgs.map((org) => org.id)
      const body = JSON.stringify({ organizationIds: organizationIds })

      const groupOptions: RequestInit = {
        ...options,
        method: 'POST',
        headers,
        body,
      }
      const response = await fetch(url, {
        credentials: 'include',
        ...groupOptions,
      }).catch((error) => {
        getErrorHandler().addError({
          name: 'Error fetching data',
          message: 'Failed to fetch data',
        })
        throw new Error(error.message)
      })
      if (!response.ok) {
        getErrorHandler().addError({
          name: 'Error fetching data',
          message: `HTTP error! status: ${response.status}`,
        })
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      if (response.status === 204) return
      // handle 400 errors by returning empty array
      if (response.status === 400) return { results: [] }
      return response.json()
    }
    // Run all requests in parallel and flatten the results
    const results = await Promise.all(orgGroups.map(fetchRolesForGroup))
    // for each returned data in results reformat to look like this  id: role.id,
    //          displayName: role.name,
    //          organization: {
    //            id: response.organizationId,
    //            name: organization,
    //          },
    // we get organization name const organization = useOrganizationsStore().getOrganizationNameById(response.organizationId)
    const returnedRoles = []
    results?.forEach((result) => {
      result?.results?.forEach((org) => {
        org?.roles?.forEach((role) => {
          returnedRoles.push({
            id: role.id,
            displayName: role.name,
            organization: {
              id: org.organizationId,
            },
          })
        })
      })
    })
    // each result looks like results[0].links, results[0].results - I want to return the .results for all items in array
    const data = returnedRoles
    return data as T
  } catch (error) {
    getErrorHandler().addError({
      name: 'Error fetching roles',
      message: error?.message || 'Failed to fetch roles',
    })
    return [] as T
  }
}

export const getMetaData = async <T = any>(
  applicationId: string,
  org: any,
  options: RequestInit = {}
): Promise<T> => {
  try {
    const tenantId =
      org?.parents?.find((org) => org.classification === 'tenant')?.id ||
      useAuthStore().getTenantId
    const virtualTenantId =
      org.classification === 'virtualTenant'
        ? org.id
        : org.virtualTenantId
        ? org.virtualTenantId
        : org?.parents?.find(
            (org) =>
              org.classification === 'virtualTenant' || org.classification === 'region'
          )?.id
    const clientId =
      org.classification === 'client'
        ? org.id
        : org?.parents?.find((org) => org.classification === 'client')?.id

    const applicationClientID =
      useApplicationStore().getApplicationClientIdById(applicationId)

    const url = `${
      import.meta.env.VITE_APP_DOMAIN_API_URL
    }/applications/${applicationClientID}/metadata`
    const accessToken = getAuthToken()
    if (!accessToken) {
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      throw new Error('User is not authenticated')
    }
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-asure-tenant-id': virtualTenantId
        ? tenantId + ':' + virtualTenantId
        : tenantId || '',
      applicationId: applicationClientID,
    }
    // get auth client id if it exists and add as x-asure-client-id to headers
    if (clientId) {
      options.headers = {
        ...options.headers,
        'x-asure-client-id': clientId,
      }
    }
    options.method = 'GET'
    options.headers = {
      ...options.headers,
      ...headers,
    }
    const response = await fetch(url, { credentials: 'include', ...options }).catch(
      (error) => {
        getErrorHandler().addError({
          name: 'Error fetching data',
          message: 'Failed to fetch data',
        })
        throw new Error(error.message)
      }
    )
    if (!response.ok) {
      getErrorHandler().addError({
        name: 'Error fetching data',
        message: `HTTP error! status: ${response.status}`,
      })

      throw new Error(`HTTP error! status: ${response.status}`)
    }
    if (response.status === 204) return
    const data = await response.json()
    return data as T
  } catch (error) {
    getErrorHandler().addError({
      name: 'Error fetching metadata',
      message: error?.message || 'Failed to fetch metadata',
    })
    return {} as T
  }
}

export type DomainUserPayload = {
  asureIdentityUserId: string
  profile: { firstName: string; lastName: string; email: string }
  roles: { id: string; name: string }[]
  metadata: Record<string, unknown>

  virtualTenantOrganizations?: {
    virtualTenantId: string
    organizations: { assigned: string[]; restricted: string[] }
    roles?: { id: string; name: string }[]
    metadata?: Record<string, unknown>
  }[]
  organizations?: { assigned: string[]; restricted: string[] }
}

export const getUser = async <T = any>(
  asureIdentityUserId: string,
  applicationId: string,
  virtualTenantIds: string[],
  options: RequestInit = {},
  showErrorMessage: boolean = true
): Promise<T> => {
  try {
    const url = `${import.meta.env.VITE_APP_DOMAIN_API_URL}/users/${asureIdentityUserId}`
    const accessToken = getAuthToken()
    if (!accessToken) {
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      throw new Error('User is not authenticated')
    }

    options.method = 'GET'
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-asure-tenant-id': useAuthStore().getTenantId || '',
      'x-asure-virtual-tenant-id': virtualTenantIds.join(','),
      Accept: 'application/vnd.domain.v2+json',
      applicationId: applicationId,
    }

    const response = await fetch(url, { credentials: 'include', ...options }).catch(
      (error) => {
        getErrorHandler().addError({
          name: 'Error fetching data',
          message: 'Failed to fetch data',
        })
        throw new Error(error.message)
      }
    )

    if (!response.ok) {
      if (showErrorMessage) {
        getErrorHandler().addError({
          name: 'Error fetching data',
          message: `HTTP error! status: ${response.status}`,
        })
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data as T
  } catch (error) {
    if (showErrorMessage) {
      getErrorHandler().addError({
        name: 'Error fetching user',
        message: error?.message || 'Failed to fetch user',
      })
    }
    return {} as T
  }
}

export const putUser = async <T = any>(
  asureIdentityUserId: string,
  applicationId: string,
  body: DomainUserPayload,
  tenantId: string,
  virtualTenantIds: string[],
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; value: string }> => {
  try {
    const url = `${import.meta.env.VITE_APP_DOMAIN_API_URL}/users/${asureIdentityUserId}`
    const accessToken = getAuthToken()
    if (!accessToken) {
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: 'User is not authenticated',
      })
      throw new Error('User is not authenticated')
    }

    options.method = 'PUT'
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-asure-tenant-id': tenantId || useAuthStore().getTenantId || '',
      'x-asure-virtual-tenant-id': virtualTenantIds.join(','),
      Accept: 'application/vnd.domain.v2+json',
      applicationId: applicationId,
    }
    options.body = JSON.stringify(body)

    const response = await fetch(url, { credentials: 'include', ...options }).catch(
      (error) => {
        getErrorHandler().addError({
          name: 'Error updating user',
          message: 'Failed to update user',
        })
        throw new Error(error.message)
      }
    )
    if (response.status === 204) {
      // Handle 204 No Content as a success
      return { success: true, value: applicationId }
    }
    if (!response.ok) {
      const errorMessage = `HTTP error! status: ${response.status}`
      getErrorHandler().addError({
        name: 'Error updating user',
        message: errorMessage,
      })
      return { success: false, error: errorMessage, value: applicationId }
    }

    const data = await response.json()
    return { success: true, data: data as T, value: applicationId }
  } catch (error) {
    const errorMessage = error?.message || 'Failed to update user'
    getErrorHandler().addError({
      name: 'Error updating user',
      message: errorMessage,
    })
    return { success: false, error: errorMessage, value: applicationId }
  }
}

export const postUser = async <T = any>(
  applicationId: string,
  body: DomainUserPayload,
  tenantId: string,
  virtualTenantIds: string[],
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; value: string }> => {
  try {
    const url = `${import.meta.env.VITE_APP_DOMAIN_API_URL}/users`
    const accessToken = getAuthToken()
    if (!accessToken) {
      const errorMessage = 'User is not authenticated'
      getErrorHandler().addError({
        name: 'Authentication Error',
        message: errorMessage,
      })
      return { success: false, error: errorMessage, value: applicationId }
    }

    options.method = 'POST'
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'x-asure-tenant-id': tenantId || useAuthStore().getTenantId || '',
      'x-asure-virtual-tenant-id': virtualTenantIds.join(','),
      Accept: 'application/vnd.domain.v2+json',
      applicationId: applicationId,
    }
    options.body = JSON.stringify(body)

    const response = await fetch(url, { credentials: 'include', ...options })

    if (response.status === 204) {
      // Handle 204 No Content as a success
      return { success: true, value: applicationId }
    }

    if (!response.ok) {
      const errorMessage = `HTTP error! status: ${response.status}`
      getErrorHandler().addError({
        name: 'Error creating user',
        message: errorMessage,
      })
      return { success: false, error: errorMessage, value: applicationId }
    }

    const data = await response.json()
    return { success: true, data: data as T, value: applicationId }
  } catch (error) {
    const errorMessage = error?.message || 'Failed to create user'
    getErrorHandler().addError({
      name: 'Error creating user',
      message: errorMessage,
    })
    return { success: false, error: errorMessage, value: applicationId }
  }
}
