export const LIST_TENANT_GROUPS = `
  query listTenantGroups(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: GroupSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantGroups(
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
        metadata {
          key
          value
        }
        createdAt
        updatedAt
      }
      pagination {
        total
      }
    }
  }
`

export const LIST_USER_ASSIGNMENT_GROUPS = `
  query listUserAssignmentGroups(
    $offset: Int
    $limit: Int
    $sortBy: GroupSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listUserAssignmentGroups(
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
        # active
        # organizations
        # users
        # assignedUsers
        # role
        # assignedRoles
        # metadata
        createdAt
        updatedAt
      }
      # pagination
    }
  }
`
export const LIST_GROUPS_BY_APP = `query listGroupsByApp($userContextRoleIds: [ID]!, $appId: ID!, $groupNameFilter: String, $limit: Int, $offset: Int) {
  listGroupsByApp(
    userContextRoleIds: $userContextRoleIds,
    appId: $appId,
    groupNameFilter: $groupNameFilter,
    limit: $limit,
    offset: $offset
  ) {
    __typename
    id
    name
    createdAt
    updatedAt
  }
}`

export const LIST_GROUPS_BY_APPS_AND_CLASSIFICATION = `query ($userContextRoleIds: [ID]!, $appIds: [ID], $classificationFilter: GroupType, $groupNameFilter: String, $limit: Int, $offset: Int, $sortBy: GroupsByAppsAndClassificationSortBy, $orderBy: OrderBy) {
  listGroupsByAppsAndClassification(
    userContextRoleIds: $userContextRoleIds,
    appIds: $appIds,
    classificationFilter: $classificationFilter,
    groupNameFilter: $groupNameFilter,
    limit: $limit,
    offset: $offset,
    sortBy: $sortBy,
    orderBy: $orderBy
  ) {
    items {
        __typename
        id
        name
        description
        classification
        createdAt
        updatedAt
        enabledApplications {
            id
            name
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
}`

export const LIST_GROUP_ORGANIZATIONS = `
query listGroupOrganizations($groupId: ID!, $offset: Int, $limit: Int, $sortBy: OrganizationSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String, $bypassCache: Boolean) {
  listGroupOrganizations(
    groupId: $groupId
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
    bypassCache: $bypassCache
  ) {
    __typename
    items {
      id
      name
      displayName
      description
      classification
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

export const GET_GROUP_BY_ID = `
  query group($id: ID!) {
    group(id: $id) {
      __typename
      id
      name
      description
      classification
      active
      createdAt
      updatedAt
      enabledApplications {
        id
        name
        displayName
        description
        classification
      }
    }
  }
`

export const LIST_GROUP_USERS = `
query listGroupUsers($groupId: ID!, $offset: Int, $limit: Int, $sortBy: UserSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String, $bypassCache: Boolean) {
  listGroupUsers(
    groupId: $groupId
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
    bypassCache: $bypassCache
  ) {
    __typename
    items {
      id
      username
      email
      firstName
      lastName
      active
      avatar
    }
    pagination {
      total
      page
      pageCount
      perPage
    }
  }
}`
