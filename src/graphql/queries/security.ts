export const LIST_PASSWORD_AUTH_CONFIGS = `
  query listTenantPasswordAuthConfigs(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: PasswordAuthConfigSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantPasswordAuthConfigs(
      tenantId: $tenantId
      offset: $offset
      limit: $limit
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      __typename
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
export const LIST_TENANT_MFA_CONFIGS = `
  query listTenantMfaAuthConfigs(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: MfaAuthConfigSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantMfaAuthConfigs(
      tenantId: $tenantId
      offset: $offset
      limit: $limit
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      __typename
      items {
        id
        name
        active
      }
      # pagination
    }
  }
`
export const MFA_AUTH_CONFIG = `
  query mfaauthconfig($id: ID!) {
    mfaauthconfig(id: $id) {
      __typename
      id
      active
      name
      cascade
      tenant {
        id
        name
      }
      assignedTenant {
        id
        name
        displayName
      }
      organizations {
        id
        name
        description
        displayName
      }
      users {
        id
        firstName
        lastName
        avatar
      }
      createdAt
      updatedAt
    }
  }
`

export const LIST_ORGS_AVAILABLE_FOR_MFA = `
  query listTenantAndOrganizationsAvailableForMfaAuthConfig(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: OrganizationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantAndOrganizationsAvailableForMfaAuthConfig(
      tenantId: $tenantId
      offset: $offset
      limit: $limit
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      __typename
      items {
        id
        name
        displayName
        description
        classification
        users {
          id
          firstName
          lastName
          username
          avatar
        }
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
