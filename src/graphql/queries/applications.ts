export const LIST_TENANT_APPLICATIONS = `
  query listTenantApplications(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: ApplicationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantApplications(
      tenantId: $tenantId
      offset: $offset
      limit: $limit
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      items {
        id
        name
        displayName
        description
        clientId
        classification
        roles {
          id
          name
          description
          displayName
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

export const APPLICATIONS = `
  query applications(
    $offset: Int
    $limit: Int
    $sortBy: ApplicationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    applications(
      offset: $offset
      limit: $limit
      sortBy: $sortBy
      orderBy: $orderBy
      filter: $filter
      filterBy: $filterBy
    ) {
      items {
        id
        displayName
        name
        clientId
        description
        classification
      }
    }
  }
`
export const LIST_APPLICATIONS_FOR_USER = `
query listApplicationsForUser($userContextRoleIds: [ID]!) {
  listApplicationsForUser(
    userContextRoleIds: $userContextRoleIds
  ) {
    __typename
    id
    name
    displayName
    description
    clientId
    callbackUrls
    classification
    # roles
    createdAt
    updatedAt
  }
}`

export const LIST_APPLICATIONS_FOR_USER_CREATION = `
query listApplicationsForUserCreation($userContextRoleIds: [ID]!) {
  listApplicationsForUserCreation(
    userContextRoleIds: $userContextRoleIds
  ) {
    __typename
    id
    name
    displayName
    description
    clientId
    callbackUrls
    classification
    # roles
    createdAt
    updatedAt
  }
}`

export const LIST_APPLICATION_PERMISSIONS = `
query listApplicationPermissions($applicationId: ID!, $offset: Int, $limit: Int, $sortBy: PermissionSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String) {
  listApplicationPermissions(
    applicationId: $applicationId
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
  ) {
    __typename
     items 
     {
     id
     name
     description
     createdAt
     }
    #  pagination
  }
}`

export const GET_APPLICATION_BY_ID = `
query application ($id: ID!) {
    application (id: $id) {
        callbackUrls
        classification
        clientId
        createdAt
        description
        displayName
        id
        isUniversal
        name
        permissionKey
        updatedAt
    }
}`
