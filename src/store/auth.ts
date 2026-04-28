import { defineStore } from 'pinia'
import { fetchRequest, fetchRegularRequest } from '@/graphql/requests'
import { queries } from '@/graphql/queries'
import { asureIdActions } from './asureid'
import { useAppStore } from './app'
import i18n from '@/locale/i18n'

export interface User {
  id: string
  given_name: string
  family_name: string
  email: string
  phone?: string
  subId?: string
  companies?: Array<Company>
  additionalInfo?: Object
  phone_number?: string
  avatar: string
  sub: string
  'custom:asure': CustomAsure
  'custom:metadata'?: Object
  version?: string
}

export interface Interaction {
  read: boolean
  write: boolean
}

export interface Application {
  id: string
  clientId?: string
  name: string
}
export interface Group {
  id: string
  name: string
}

export interface Organization {
  classification: string
  groupIds: Array<string>
  id: string
  metadata: Array<Object>
  name: string
  tenantId: string
  virtualTenantId: string
}
export interface Permission {
  id: string
  name: string
  description: string
}
export interface Resource {
  id: string
  name: string
  displayName: string
  applicationIds: Array<string>
}
export interface Role {
  id: string
  name: string
  managedBy?: Array<string>
  isLegacyRole?: boolean
  metadata?: Array<Object>
  ruleIds?: Array<string>
  organizationIds?: Array<string>
  applicationId?: string
  organizations?: Array<Company>
  permissions?: Array<string>
  resource?: string
  applications?: Array<Application>
}
export interface Definition {
  effect: string
  permissions: Array<string>
  identifiers: Array<string>
}
export interface Rule {
  id: string
  name: string
  identityResourceId: string
  definition: Definition
  appliesWithin: Array<Object>
  roleIds: Array<string>
}
export interface Tenant {
  id: string
  logoUrl: string
  metadata: Object
  name: string
}
export interface VirtualTenant {
  id: string
  name: string
  tenantId: string
}
export interface Details {
  applications: Array<Application>
  groups: Array<Group>
  organizations: Array<Organization>
  permissions: Array<Permission>
  resources: Array<Resource>
  roles: Array<Role>
  rules: Array<Rule>
  tenants: Array<Tenant>
  virtualTenants: Array<VirtualTenant>
}
export interface CustomAsure {
  applicationClientId?: string
  assignments?: Array<Object>
  details?: Details
  sessionId: string
  tenantId: string
  tenantLogoUrl: string
  userId: string
  username?: string
  policy?: Array<Policy>
  rolesAndPermissions?: Array<Role>
}

export interface Policy {
  identityResourceId: string
  applicationId: string
  applicationClientId: string
  allowedIdentifiers: Array<string>
  deniedIdentifiers: Array<string>
  permissions: Array<string>
  appliesWithin: Array<Apply>
  roleIds: Array<string>
  ruleIds: Array<string>
}

export interface Apply {
  tenantId: string
  virtualTenantId: string
  organizationId: string
}
export interface Metadata {
  siteUrl?: string
  [key: string]: any
}
export interface Company {
  classification: string
  id: string
  name: string
  virtualTenantId?: string
  metadata: Metadata
  employeeRoleIds?: Array<string>
  managerRoleIds?: Array<string>
}

export interface User {
  id: string
  given_name: string
  family_name: string
  email: string
  phone?: string
  subId?: string
  companies?: Array<Company>
  additionalInfo?: Object
  phone_number?: string
  avatar: string
  sub: string
  'custom:asure': CustomAsure
  'custom:metadata'?: Object
  version?: string
}
export const useAuthStore = defineStore('auth', {
  state: () => ({
    authenticated_user: null as any,
    organizations: [] as Array<any>,
    userInfo: {} as User,
  }),
  getters: {
    firstName: (state) => state.userInfo?.given_name,
    lastName: (state) => state.userInfo?.family_name,
    getAccessToken: (state) => {
      if (!state.authenticated_user) {
        return null
      }
      return state.authenticated_user.access_token
    },
    getAuthenticatedUser: (state) => {
      return state.authenticated_user
    },
    getCurrentOrganization: (state) => {
      // getUserContextRoles and check the allowedWithin property if it is * return the tenant if otherwise return the id of the first item in that array
      const identityPolcies = state.userInfo['custom:asure']?.policy.filter((p: any) =>
        p?.permissions.some((permission: any) => permission.includes('identity'))
      )
      if (identityPolcies && identityPolcies?.length) {
        const allowedWithin =  identityPolcies[0].allowedIdentifiers &&  identityPolcies[0].allowedIdentifiers.length > 0 ? identityPolcies[0].allowedIdentifiers[0] : null
        if (allowedWithin === '*') {
          return state.organizations.find((org) => org.classification === 'tenant')?.id
        } else if (allowedWithin.length > 0) {
          return state.organizations.find((org) => org.id === allowedWithin)?.id
        }
      }
      return null
    },
    getTenantId: (state) => {
      const customAsure = state?.userInfo ? state?.userInfo['custom:asure'] : null
      if (!customAsure) {
        return
      }

      return customAsure.tenantId
    },
    getUserContextRoles: (state) => {
      if (state.userInfo && state.userInfo['custom:asure']) {
        // for each policy in userInfo['custom:asure'].policies if any of the policy.permissions array items includes 'identity'
        const policies = state?.userInfo['custom:asure']?.policy.filter((p: any) =>
          p?.permissions.some(
            (permission: any) =>
              permission.includes('identity') &&
              !permission.includes('identity:user:self')
          )
        )
        // concatinate all the roleIds from the policies policy.roleIds
        const roleIds = policies?.flatMap((p: any) => p.roleIds)
        const ruleIds = policies?.flatMap((p: any) => p.ruleIds)
        // get rules
        const rules = state?.userInfo['custom:asure']?.details?.rules.filter((r: any) =>
          ruleIds.includes(r.id)
        )
        const userContextRoleIds = [
          ...new Set([...roleIds, ...rules.flatMap((r: any) => r.roleIds)]),
        ]
        return userContextRoleIds || []
      }
      return []
    },
    isTokenExpired: (state) => {
      // Check if the access token is expired
      const now = Math.floor(Date.now() / 1000)
      return state.authenticated_user?.expires_at < now
    },
    getUsername: (state) => state.userInfo['custom:asure']?.username,
    getSessionId: (state) => state.userInfo['custom:asure']?.sessionId,
    accountInformation: (state) => {
      return {
        firstName: state.userInfo?.given_name,
        lastName: state.userInfo?.family_name,
        email: state.userInfo?.email,
        mobileNumber: state.userInfo?.phone_number,
        username: state.userInfo['custom:asure']?.username,
      }
    },
    getUserInfoDetails: (state) => state?.userInfo,
    getAsureUserId: (state) => state.userInfo['custom:asure']?.userId,
    getApplicationsMapping: (state) => {
      const applications = state.userInfo['custom:asure']?.details?.applications
      if (applications) {
        const result = {}
        applications.forEach((obj) => {
          result[obj.clientId] = obj
        })
        return result
      }
      return null
    },
    getTenantName: (state) => {
      const customAsure = state.userInfo['custom:asure']
      if (!customAsure) {
        return
      }
      // find organization detail with this customAsure.tenantId
      const tenant = state.organizations.find((org) => org.id === customAsure.tenantId)
      return tenant ? tenant.displayName : ''
    },
    getClientId: (state) => {
      const customAsure = state.userInfo['custom:asure']
      if (!customAsure) {
        return
      }
      // find any organization that has classification client
      const clientOrg = state.userInfo['custom:asure']?.details?.organizations.find(
        (org: any) => org.classification === 'client'
      )
      return clientOrg ? clientOrg.id : ''
    },
    hasPermissionsForOrganization: (state) => (permissions: string[], orgId: string) => {
      // find policy for this application
      const policies = state.userInfo['custom:asure']?.policy || []
      let filteredPolicies = policies
      if (orgId) {
        filteredPolicies = policies.filter((policy) =>
          policy.appliesWithin.some(
            (apply) => apply.organizationId === orgId || apply.organizationId === '*'
          )
        )
      }
      return filteredPolicies.some((p: any) =>
        p.permissions.some((perm: any) => permissions.includes(perm))
      )
    },
    getIdentityAdminOrganizationId: (state) => {
      const customAsure = state.userInfo['custom:asure']
      if (!customAsure) {
        return
      }
      // go through policies for policies where permissions that contain both identity and '.write'
      if (state.userInfo && state.userInfo['custom:asure']) {
        // for each policy in userInfo['custom:asure'].policies if any of the policy.permissions array items includes 'identity'
        const policies = state?.userInfo['custom:asure']?.policy.filter((p: any) =>
          p?.permissions.some(
            (permission: any) =>
              permission.includes('identity') &&
              !permission.includes('identity:user:self')
          )
        )
        if (policies.length > 0) {
          // If we found any policies, return the organization ID
          return (
            policies[0].appliesWithin[0].organizationId ||
            policies[0].appliesWithin[0].virtualTenantId ||
            policies[0].appliesWithin[0].tenantId
          )
        }
      }
    },
    getUserTenantAndVirtualTenantIds: (state) => {
      // find the roles with identity.write or identity:user.write permissions
      if (state.userInfo && state.userInfo['custom:asure']) {
        // for each policy in userInfo['custom:asure'].policies if any of the policy.permissions array items includes 'identity'
        const policies = state?.userInfo['custom:asure']?.policy.filter((p: any) =>
          p?.permissions.some(
            (permission: any) =>
              permission.includes('identity.write') &&
              permission.includes('identity:user.write')
          )
        )
        const tenantIds = [
          ...new Set(
            policies.flatMap((p: any) =>
              p.appliesWithin
                .filter((apply) => apply.tenantId && apply.tenantId !== '*')
                .map((apply) => apply.tenantId)
            )
          ),
        ]
        const virtualTenantIds = [
          ...new Set(
            policies.flatMap((p: any) =>
              p.appliesWithin
                .filter((apply) => apply.virtualTenantId && apply.virtualTenantId !== '*')
                .map((apply) => apply.virtualTenantId)
            )
          ),
        ]
        return [...tenantIds, ...virtualTenantIds]
      }
      return []
    },
    tenantHasVirtualTenants: (state) => {
      const customAsure = state.userInfo['custom:asure']
      if (!customAsure) {
        return false
      }
      const virtualTenants = state.userInfo['custom:asure']?.details?.virtualTenants
      return virtualTenants && virtualTenants.length > 0
    },
    hasAdditionalApplications: (state) => {
      // if user has any application other than this application AND the application is not the identity application and they have identity:user:self as their only identity permission
      const applications = state.userInfo['custom:asure']?.details?.applications || []
      const policies = state.userInfo['custom:asure']?.policy || []
      // find policy permissions that start with 'identity'
      const allPermissions = policies.flatMap((policy) => policy.permissions)
      // are there any identity permissions besides 'identity:user:self'
      const identityPermissions = allPermissions.filter((permission) =>
        permission.includes('identity')
      )
      // remove identity:user:self
      const nonSelfPermissions = identityPermissions.filter(
        (id) => id != 'identity:user:self'
      )
      if (nonSelfPermissions.length > 0) {
        return true
      } else {
        return applications.length > 2
      }
    },
    getOrganizationNameById: (state) => (orgId: string) => {
      const organization = state.organizations.find((org) => org.id === orgId)
      return organization ? organization.name : orgId
    },
    getOrganizationClassificationById: (state) => (orgId: string) => {
      const organization = state.organizations.find((org) => org.id === orgId)
      return organization ? organization.classification : orgId
    },
    isLoaded: (state) => !!state.userInfo && Object.keys(state.userInfo).length > 0,
    getCurrentOrgIdandClassification: (state) => {
      const customAsure = state.userInfo['custom:asure']
      if (!customAsure) {
        return
      }
      // getUserContextRoles and check the allowedWithin property if it is * return the tenant if otherwise return the id of the first item in that array
      const identityPolcies = state.userInfo['custom:asure']?.policy.filter((p: any) =>
        p?.permissions.some((permission: any) => permission.includes('identity'))
      )
      if (identityPolcies?.length) {
        const allowedWithin = identityPolcies[0].allowedIdentifiers[0]
        if (allowedWithin === '*') {
          const org = state.organizations.find((org) => org.classification === 'tenant')
          return org
        } else if (allowedWithin.length > 0) {
          const org = state.organizations.find((org) => org.id === allowedWithin)
          return org
        }
      }
      return null
    },
  },
  actions: {
    setAuthenticatedUser(user: any) {
      this.authenticated_user = user
    },
    async getUserOrganizationAssignments() {
      const response = await fetchRequest(queries.LIST_USER_ASSIGNMENT_ORGS, {
        offset: 0,
        limit: 100,
        sortBy: null,
        orderBy: null,
        filter: null,
        filterBy: null,
        limitOrgTypeToSubVirtualTenant: false,
      })
      this.organizations = response.data.listUserAssignmentOrganizations.items
    },
    async getUserInfo() {
      const userInfo = await fetchRegularRequest(
        `${import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN}/oauth2/userinfo`
      )
      this.userInfo = userInfo
      // get the identity roles from userInfo
    },
    async updateAccountInformation(userInfo) {
      // check that all values are not empty
      if (
        userInfo.firstName === '' ||
        userInfo.lastName === '' ||
        userInfo.email === ''
      ) {
        const appStore = useAppStore()
        appStore.addError({
          message: i18n.global.t('fieldsAll'),
          name: 'UpdateAccountInformation',
        })
        return false
      }
      if (userInfo) {
        const result = await asureIdActions.updateAccountInformation(userInfo)
        const { email, firstName, lastName, mobileNumber } = result
        this.userInfo.given_name = firstName
        this.userInfo.family_name = lastName
        this.userInfo.phone_number = mobileNumber
        this.userInfo.email = email
        Object.assign(this.accountInformation, {
          firstName,
          lastName,
          email,
          mobileNumber,
          username: this.userInfo['custom:asure']?.username,
        })
        return result
      } else {
        return userInfo
      }
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
