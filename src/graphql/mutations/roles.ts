export const BULK_UPDATE_ROLES_FOR_USER = `
  mutation bulkUpdateRolesForUser($userId: ID!, $roleIds: [ID!]!) {
    bulkUpdateRolesForUser(userId: $userId, roleIds: $roleIds)
  }
`

export const ADD_ROLE_TO_APPLICATION = `
  mutation addRoleToApplication($roleId: ID!, $applicationId: ID!) {
    addRoleToApplication(roleId: $roleId, applicationId: $applicationId) {
      __typename
      id
      name
      displayName
      description
    }
  }
`

export const REMOVE_PERMISSION_FROM_ROLE = `
  mutation removePermissionFromRole($permissionId: ID!, $roleId: ID!) {
    removePermissionFromRole(permissionId: $permissionId, roleId: $roleId) {
      __typename
      id
      description
    }
  }
`

export const CREATE_ROLE = `
  mutation createRole($input: RoleInput!) {
    createRole(input: $input) {
      __typename
      id
      name
      displayName
      description
      resourceId
      isLegacyAppManaged
      isPermanentUserRole
      createdAt
      updatedAt
    }
  }
`

export const ADD_PERMISSION_TO_ROLE = `
  mutation addPermissionToRole($permissionId: ID!, $roleId: ID!) {
    addPermissionToRole(permissionId: $permissionId, roleId: $roleId) {
      __typename
      id
      name
      description
      createdAt
      updatedAt
    }
  }
`

export const ASSIGN_ROLE_TO_USER = `
  mutation AssignRoleToUser($roleId: ID!, $userId: ID!) {
    assignRoleToUser(roleId: $roleId, userId: $userId) {
      id
      name
      displayName
    }
  }
`

export const UNASSIGN_ROLE_TO_USER = `
  mutation UnassignRoleFromUser($roleId: ID!, $userId: ID!) {
    unassignRoleFromUser(roleId: $roleId, userId: $userId) {
      id
      name
      displayName
    }
  }
`

export const ASSIGN_ROLE_TO_ORGANISATION = `
  mutation AssignRoleToOrganization($roleId: ID!, $organizationId: ID!) {
    assignRoleToOrganization(roleId: $roleId, organizationId: $organizationId) {
      id
      name
      displayName
    }
  }
`
