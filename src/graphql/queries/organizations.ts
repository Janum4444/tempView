export const LIST_USER_ASSIGNMENT_ORGS = `
  query listUserAssignmentOrganizations(
    $offset: Int
    $limit: Int
    $sortBy: OrganizationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
    $limitOrgTypeToSubVirtualTenant: Boolean
  ) {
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
        metadata{
            id
            value
        }
        tenant{
          id
          name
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

export const GET_ORGANIZATION_BY_ID = `
  query organization($id: ID!) {
    organization(id: $id) {
      __typename
      id
      name
      displayName
      classification
      description
      active
      resourceId
      # users
      # roles
      # activity
      # tenant
      # organizations
      metadata {
        key
        value
      }
      createdAt
      updatedAt
    }
  }
`

export const LIST_ORGANIZATION_ORGANIZATIONS = `
  query listOrganizationOrganizations(
    $organizationId: ID!
    $offset: Int
    $limit: Int
    $sortBy: OrganizationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listAllOrganizationOrganizations(
      organizationId: $organizationId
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
        classification
      }
      # pagination
    }
  }
`

export const LIST_ORGANIZATON_PARENT_TRAVERSAL = `
  query listOrganizationParentTraversal($id: ID!) {
    listOrganizationParentTraversal(id: $id) {
      __typename
      id
      name
      displayName
      classification
      description
      resourceId
      active
      # tenant
      # users
      # roles
      # activity
      # organizations
      # metadata
      createdAt
      updatedAt
    }
  }
`

export const LIST_CHILD_ORGANIZATIONS = `
  query listChildOrganizations(
    $ids: [ID!]!
    $sortBy: OrganizationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listChildOrganizations(
      ids: $ids
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      id
      children {
        id
        name
        displayName
        description
        classification
      }
    }
  }
`
export const LIST_TENANT_ORGANIZATIONS = `
query listTenantOrganizations($tenantId: ID!, $offset: Int, $limit: Int, $sortBy: OrganizationSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String) {
  listTenantOrganizations(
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

export const LIST_ORGANIZATIONS_BY_APP = `
query listOrganizationsByApp($userContextRoleIds: [ID]!, $appId: ID!, $organizationNameFilter: String, $limit: Int, $offset: Int) {
  listOrganizationsByApp(
    userContextRoleIds: $userContextRoleIds,
    appId: $appId,
    organizationNameFilter: $organizationNameFilter,
    limit: $limit,
    offset: $offset
  ) {
    __typename
    id
    name
    displayName
    description
    classification
    createdAt
    updatedAt
  }
}`
export const LIST_APPLICATIONS_FOR_ORGANIZATION = `
query listApplicationsForOrganization(
  $userContextRoleIds: [ID!]!
  $organizationId: ID!
) {
  listApplicationsForOrganization(
    userContextRoleIds: $userContextRoleIds
    organizationId: $organizationId
  ) {
    available {
        __typename
        id
        name
        displayName
        description
        clientId
        callbackUrls
        createdAt
        updatedAt
        classification
    }
    enabled {
        __typename
        id
        name
        displayName
        description
        clientId
        callbackUrls
        createdAt
        updatedAt
        classification
    }
    inheritedDisabled {
        __typename
        id
        name
        displayName
        description
        clientId
        callbackUrls
        createdAt
        updatedAt
        classification
    }
  }
}
`
export const LIST_ORGANIZATION_ROLES = `
query listOrganizationRoles($organizationId: ID!, $offset: Int, $limit: Int, $sortBy: RoleSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String) {
  listOrganizationRoles(
    organizationId: $organizationId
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
      createdAt
      updatedAt
      users {
        id
      }      
    }
    # pagination
  }
}
`
export const ORGANIZATION_HAS_USERS_FOR_APP = `
query organizationHasUserForApp($userContextRoleIds: [ID]!, $organizationId: ID!, $appId: ID!) {
  organizationHasUserForApp(userContextRoleIds: $userContextRoleIds, organizationId: $organizationId, appId: $appId)
}`

export const LIST_ORGANIZATIONS_BY_TENANT_AND_APP = `
query listOrganizationsByTenantsAndApps($userContextRoleIds: [ID]!, $tenantIds: [ID], $appIds: [ID], $classificationFilters: [String], $organizationNameFilter: String, $limit: Int, $offset: Int, $sortBy: OrganizationsByTenantsAndAppsSortBy, $orderBy: OrderBy) {
  listOrganizationsByTenantsAndApps(
    userContextRoleIds: $userContextRoleIds,
    tenantIds: $tenantIds,
    appIds: $appIds,
    classificationFilters: $classificationFilters,
    organizationNameFilter: $organizationNameFilter,
    limit: $limit,
    offset: $offset,
    sortBy: $sortBy,
    orderBy: $orderBy
  ) {
    items {
        __typename
        id
        name
        displayName
        description
        classification
        resourceId
        active
        metadata {
            id
            key
            value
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
export const ORGANIZATION_BY_ID = `
query organization($id: ID!) {
  organization(id: $id) {
    __typename
    id
    name
    displayName
    description
    classification
  }
}`
