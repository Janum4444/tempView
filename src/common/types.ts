import { GroupType } from './enums'

export type User = {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  active: boolean
  avatar?: string
}

export type UserPermission =
  | 'identity'
  | 'identity.write'
  | 'identity:user'
  | 'identity:user.write'
  | 'identity:user:account-settings.write'
  | 'identity:organizations'
  | 'identity:organizations.write'
  | 'identity:role'
  | 'identity:role.write'
  | 'identity:security'
  | 'identity:security.write'

export type Organization = {
  id: string
  name: string
  displayName: string
  description: string
  classification:
    | 'tenant'
    | 'organization'
    | 'client'
    | 'company'
    | 'department'
    | 'branch'
    | 'division'
    | 'team'
    | 'virtualTenant'
    | 'region'
  children?: Organization[]
  parents: Organization[]
  resourceId: string
  active: boolean
}

export type Group = {
  id: string
  name: string
  description?: string
  classification: GroupType
  active?: boolean
  enabledApplications: Applications[]
  metadata: {
    key: string
    value: string
  }
  createdAt?: string
  updatedAt?: string
}

export type GroupRow = {
  id: string
  name: string
  classification: string
  applicationName: string,
  createdAt?: string
  updatedAt?: string
}

export type TableColumn = {
  id: string
  displayName: string
  size?: number
  sortable?: boolean
  field?: string
}

export type Pagination = {
  total: number
  page: number
  pageCount: number
  perPage: number
}

export type Role = {
  id: string
  name: string
  description: string
  isPermanentUserRole?: boolean | null
}

export type SimpleOrganization = {
  id: string
  name: string
  displayName: string
}
export interface ApplicationStep {
  id: string
  complete: boolean
  name: string
}
export type TenantRow = {
  id: string
  name: string
  displayName: string
  subDomain: string
  emailSenderAddress: string
  cognitoUserpoolId?: string
  logoUrl?: string
}

export type Applications = {
  id: string
  name: string
  displayName: string
  description: string
  clientId: string
  classification: string
  callbackUrls: string[]
  createdAt: string
  updatedAt: string
}

export type Tenant = {
  active: boolean
  virtualTenant: string
  organizations: Array<Omit<Organization, 'description' | 'children'>>
  applications: Applications[]
  createdAt: string
  updatedAt: string
} & TenantRow

// UserInput interface generated from provided JSON
export interface UserOrganization {
  assigned: any[]
  restricted: any[]
}
export interface UserRole {
  id: string
  name: string
  displayName: string
  organization?: any
  organizations?: any[]
  groups?: any[]
}
export interface VirtualTenantOrganization {
  virtualTenantId: string
  organizations: {
    assigned: any[]
    restricted: any[]
  }
}
export interface UserInput {
  asureIdentityUserId: string
  profile: {
    firstName: string
    lastName: string
    email: string
  }
  virtualTenantOrganizations: Array<VirtualTenantOrganization>
  organizations: {
    assigned: any[]
    restricted: any[]
  }
  roles: Array<UserRole>
  metadata: {
    [key: string]: any
  }
}

export interface UserUpdateInput {
  input: {
    firstName: string
    lastName: string
    email: string
    username: string
    tenantId: string
  }
  rolesToAdd: Array<string>
  rolesToRemove: Array<string>
  rulesToAdd: Array<string>
  rulesToRemove: Array<string>
  legacyAppRolesToAdd: Array<string>
  legacyAppRolesToRemove: Array<string>
}

export interface applicationSummary {
  applicationId: string
  virtualTenantOrganizations?: Array<VirtualTenantOrganization>
  organizations?: Array<UserOrganization>
  roles: Array<UserRole>
  metadata: {
    [key: string]: any
  }
  status: 0 | 1 | 2
}

export interface Migration {
  id: string
  name: string
  asureIdentityEnabled: boolean
  externalClientApplicationId: string
  migrationEnabled: boolean
  jitStartDate: string
  jitTerminationDate: string
  originUri: string
  tenantCompanyId: string
  tenantId: string
  nativeLoginCount?: number
}

export interface MigrationInput {
  name: string
  asureIdentityEnabled: boolean
  externalClientApplicationId: string
  externalClientApplicationName: string
  migrationEnabled: boolean
  jitStartDate: string
  jitTerminationDate: string
  originUri: string
  tenantCompanyId: string
  tenantId: string
  nativeLoginCount?: number
}
