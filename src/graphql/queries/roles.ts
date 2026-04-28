export const ROLE = `
  query role($id: ID!) {
    role(id: $id) {
      __typename
      id
      name
      displayName
      description
      permissions {
        id
        name
        description
      }
      applications {
        id
        name
        displayName
      }
    }
  }
`

export const PERMISSIONS = `
  query permissions {
    permissions {
      __typename
      items {
        id
        name
        description
      }
    }
  }
`

export const LIST_ROLES_FOR_USER_ORGS = `
  query listAllRolesAssignedToUserOrganizations {
    listAllRolesAssignedToUserOrganizations {
      __typename
      id
      name
      displayName
      description
      tenants {
        id
        name
        displayName
      }
      organizations {
        id
        name
        displayName
      }
      groups {
        id
        name
      }
      applications {
        id
        name
        displayName
      }
    }
  }
`

export const LIST_ROLES_BY_IDENTIFIER_IDS = `
  query listRolesByIdentifierIds($identifierIds: [ID!]!) {
    listRolesByIdentifierIds(identifierIds: $identifierIds) {
      __typename
      id
      name
      displayName
      description
      applications {
        id
        name
        displayName
      }
      tenants {
        id
        name
        displayName
      }
      organizations {
        id
        name
        displayName
        description
        classification
      }
      groups {
        id
        name
      }
    }
  }
`

export const LIST_APPLICATION_ROLES = `
  query listApplicationsWithRolesAssignedToUserOrganizations {
    listApplicationsWithRolesAssignedToUserOrganizations {
      __typename
      id
      name
      displayName
      description
      roles {
        id
        name
        displayName
        description
      }
    }
  }
`

export const ALL_PERMISSION = `
  query permissions {
    permissions {
      __typename
      items {
        id
        name
        description
      }
    }
  }
`

export const LIST_ROLES_FOR_USER = `
  query listRolesForUser(
    $userId: ID!
    $offset: Int
    $limit: Int
    $sortBy: RoleSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listRolesForUser(
      userId: $userId
      offset: $offset
      limit: $limit
      filter: $filter
      filterBy: $filterBy
      sortBy: $sortBy
      orderBy: $orderBy
    ) {
      __typename
      items {
        id
        name
        displayName
        description
        isPermanentUserRole
        isLegacyAppManaged
        resourceId
        applications {
          id
          name
          displayName
        }
        organizations {
          id
          name
          displayName
          description
          classification
        }
        tenants {
          id
          name
          displayName
        }
        groups {
          id
          name
        }
        permissions {
          id
          name
          description
        }
      }
      # pagination
    }
  }
`
export const LIST_ROLES_BY_APPLICATION_ID = `
query listApplicationRoles($applicationId: ID!, $offset: Int, $limit: Int, $sortBy: RoleSortBy, $orderBy: OrderBy, $filter: String, $filterBy: String) {
  listApplicationRoles(
    applicationId: $applicationId
    offset: $offset
    limit: $limit
    sortBy: $sortBy
    orderBy: $orderBy
    filter: $filter
    filterBy: $filterBy
  ) {
    # __typename
     items {
     id
     name
     displayName
     description}
     pagination {
       total
       page
       pageCount
       perPage}
}}`

export const LIST_OF_ROLES_BY_APPLICATION_AND_ENTITIES = `query listRolesByAppsAndEntities($userContextRoleIds: [ID]!, $appIds: [ID]!, $entityIds: [ID]!, $entityNameFilter: String, $roleNameFilter: String, $limit: Int, $offset: Int) {
  listRolesByAppsAndEntities(
    userContextRoleIds: $userContextRoleIds
    appIds: $appIds
    entityIds: $entityIds
    entityNameFilter: $entityNameFilter
    roleNameFilter: $roleNameFilter
    limit: $limit
    offset: $offset
  ) {
    __typename
    id
    name
    displayName
    description
    isLegacyAppManaged
    isPermanentUserRole
    tenants {
        id
        name
    }
    organizations {
        id
        name
        classification
    }
    groups {
        id
        name
    }
  }
}`

export const LIST_ROLES_BY_APPLICATIONS_AND_ORGANIZATIONS = `query listRolesByAppsAndOrganizations($userContextRoleIds: [ID]!, $appIds: [ID], $organizationIds: [ID], $roleNameFilter: String, $limit: Int, $offset: Int, $sortBy: RolesByAppsAndOrganizationsSortBy, $orderBy: OrderBy) {
  listRolesByAppsAndOrganizations(
    userContextRoleIds: $userContextRoleIds
    appIds: $appIds
    organizationIds: $organizationIds
    roleNameFilter: $roleNameFilter
    limit: $limit
    offset: $offset,
    sortBy: $sortBy,
    orderBy: $orderBy
  ) {
    items {
        __typename
        ... on Role {
            id
            name
            displayName
            description
            isLegacyAppManaged
            isPermanentUserRole
            tenants {
                id
                name
            }
            organizations {
                id
                name
                classification
            }
            groups {
                id
                name
            }
            applications {
                id
                name
                displayName
            }
        }
        
    }
    pagination {
        total
        page
        perPage
        pageCount
    }
  }
}`
