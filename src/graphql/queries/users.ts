export const GET_USER_TENANT_AND_ORGANIZATION_ASSIGNMENTS = `
  query listUserTenantAndOrganizationAssignments($id: ID) {
    listUserTenantAndOrganizationAssignments(id: $id) {
      id
      name
      displayName
      description
      classification
      childOrgCount
    }
  }
`

export const GET_NEXT_ORG = `
  query ListNextOrg($organizationId: ID) {
    listNextOrg(organizationId: $organizationId) {
      items {
        id
        organization
      }
    }
  }
`

export const GET_USERS_ASSIGNED_TO_TENANT_OR_ORGANIZATION_LIST = `
  query listUsersAssignedToTenantOrOrganization(
    $id: ID!
    $offset: Int
    $limit: Int
    $filter: String
    $filterBy: String
    $sortBy: UserSortBy
    $orderBy: OrderBy
  ) {
    listUsersAssignedToTenantOrOrganization(
      id: $id
      offset: $offset
      limit: $limit
      filter: $filter
      filterBy: $filterBy
      sortBy: $sortBy
      orderBy: $orderBy
    ) {
      items {
        id
        username
        email
        firstName
        lastName
        active
        avatar
        country
        mobileNumber
        tenant {
          id
          name
          displayName
        }
        roles {
          id
          name
          description
        }
        organizations {
          id
          name
          displayName
        }
        createdAt
        updatedAt
      }
      pagination {
        total
        page
        pageCount
        perPage
      }
    }
  }
`

export const GET_USER_BY_ID = `
  query User($userId: ID!) {
    user(id: $userId) {
      id
      username
      email
      firstName
      lastName
      active
      country
      mobileNumber
      avatar
      roles {
        id
        name
        description
        isPermanentUserRole
        applications {
          id
          name
          displayName
        }
      }
      rules {
        id
        notAppliesWithinOrganization {
            id
            name
        }
      }
      tenant {
        id
        name
        displayName
      }
      organizations {
        id
        name
        displayName
      }
      createdAt
      updatedAt
    }
  }
`

export const GET_USER_BY_SESSION = `
  query UserBySession {
    userBySession {
      id
      username
      email
      firstName
      lastName
      active
      country
      mobileNumber
      roles {
        id
        name
        description
      }
      organizations {
        id
        name
        displayName
      }
      tenant {
        id
        name
        displayName
        logoUrl
      }
      createdAt
      updatedAt
      avatar
    }
  }
`

export const LIST_TENANT_PASSWORD_AUTH_CONFIGS = `
  query listTenantPasswordAuthConfigs(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $filter: String
    $filterBy: String
    $sortBy: PasswordAuthConfigSortBy
    $orderBy: OrderBy
  ) {
    listTenantPasswordAuthConfigs(
      tenantId: $tenantId
      offset: $offset
      limit: $limit
      filter: $filter
      filterBy: $filterBy
      sortBy: $sortBy
      orderBy: $orderBy
    ) {
      items {
        id
        uppercaseLetter
        lowercaseLetter
        numbers
        symbols
        minLength
        maxLength
        passwordHistory
        passwordHistoryActive
        lockoutActive
        lockoutAttempts
        lockoutDurationInMins
        createdAt
        updatedAt
      }
    }
  }
`

export const NEXT_AVAILABLE_USERNAME = `
  query nextAvailableUsername($username: String!) {
    nextAvailableUsername(username: $username)
  }
`
export const FORCE_PASSWORD_RESET = `
mutation adminForceUserPasswordReset($username: String!) {
  adminForceUserPasswordReset(username: $username) 
}
`
export const ACTIVATE_USER = `
mutation activateUser($id: ID!) {
  activateUser(id: $id) {
    id
}
}
`
export const DEACTIVATE_USER = `
mutation deactivateUser($id: ID!) {
  deactivateUser(id: $id) {
    id
}
}
`
export const DELETE_USER = `
mutation deleteUser($id: ID!) {
  deleteUser(id: $id) {
    id
  }
}
`
export const LIST_ALL_USERS_BY_USERCONTEXT = `
query listAllUsersByUserContext($userContextRoleIds: [ID]!, $organizationIdFilter: ID, $usernameFilter: String, $limit: Int, $offset: Int, $sortBy: AllUsersByUserContextSortBy, $orderBy: OrderBy) {
  listAllUsersByUserContext(
    userContextRoleIds: $userContextRoleIds
    organizationIdFilter: $organizationIdFilter
    usernameFilter: $usernameFilter
    limit: $limit
    offset: $offset
    sortBy: $sortBy
    orderBy: $orderBy
  ) {
    __typename
    items {
        id
        firstName
        lastName
        username
        email
        active
    }
    pagination {
        total
        page
        pageCount
        perPage
    }
  }
}`

export const LIST_ALL_USERS_ASSIGNED_TO_TENANT = `
query listAllUsersAssignedToTenant($tenantId: ID!, $offset: Int, $limit: Int, $sortBy: UserSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String) {
  listAllUsersAssignedToTenant(
    tenantId: $tenantId
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
  ) {
    __typename
    # items
    # pagination
  }
}`

export const LIST_ROLES_FOR_USER = `
query listRolesForUser($filter: String, $filterBy: String, $limit: Int, $offset: Int,  $sortBy: RoleSortBy, $orderBy: OrderBy, $userId: ID!) {
listRolesForUser(userId: $userId, filter: $filter, filterBy: $filterBy, limit: $limit, offset: $offset, orderBy: $orderBy, sortBy: $sortBy) {
items {
  id
  name
  displayName
  isLegacyRoleSymLink
  isLegacyAppManaged
  metadata {
    id
    key
    value
  }
  rules {
    appliesWithinGroup {
      id
      name
    }
    appliesWithinOrganization {
      id
      name
      displayName
    }
    appliesWithinTenant {
      id
      name
      displayName
    }
    notAppliesWithinGroup {
      id
      name
    }
    notAppliesWithinOrganization {
      id
      name
      displayName
    }
    notAppliesWithinTenant {
      id
      name
      displayName
    }
  }
  tenants {
   id
   name
   displayName
  }
  applications {
    id
    name
    displayName
    clientId
    classification
  }
  organizations {
    id
    name
    displayName
    description
    classification}
    groups {
            id
            name
        }
}
}
}
`
export const LIST_ALL_USER_ASSIGNMENT_ORGANIZATIONS = `
query listUserAssignmentOrganizations($offset: Int, $limit: Int, $sortBy: OrganizationSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String, $limitOrgTypeToSubVirtualTenant: Boolean) {
  listUserAssignmentOrganizations(
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
    limitOrgTypeToSubVirtualTenant: $limitOrgTypeToSubVirtualTenant
  ) {
    __typename
    items {
      id
      name
      displayName
      description
      classification
    }
    pagination {
      total
      page
      pageCount
      perPage
    }
  }
}`

export const LIST_RULES_ASSIGNED_TO_USER = `
query listRulesAssignedToUser(
  $bypassCache: Boolean,
  $filter: String,
  $filterBy: String,
  $limit: Int,
  $offset: Int,
  $orderBy: OrderBy,
  $sortBy: RuleSortBy,
  $userId: ID!,
) {
  listRulesAssignedToUser(
    bypassCache: $bypassCache
    filter: $filter
    filterBy: $filterBy
    limit: $limit
    offset: $offset
    orderBy: $orderBy
    sortBy: $sortBy
    userId: $userId
  ) {
   items {
    application {
        id
    }
    notAppliesWithinOrganization {
        id
        name
        displayName
        description
        classification
    }
    id
   }
  }
}`
