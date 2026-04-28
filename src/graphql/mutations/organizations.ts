export const BULK_UPDATE_ORGS_FOR_USER = `
  mutation bulkUpdateOrgsForUser($userId: ID!, $organizationIds: [ID!]!) {
    bulkUpdateOrgsForUser(userId: $userId, orgIds: $organizationIds)
  }
`

export const CREATE_ORGANIZATION = `
  mutation createOrganization($input: OrganizationInput!) {
    createOrganization(input: $input) {
      __typename
      id
      name
      displayName
      classification
      description
      active
      metadata {
        key
        value
      }
      createdAt
      updatedAt
    }
  }
`

export const UPDATE_ORGANIZATION = `
  mutation updateOrganization($id: ID!, $input: OrganizationUpdateInput!) {
    updateOrganization(id: $id, input: $input) {
      __typename
      id
      name
      displayName
      classification
      description
      active
      metadata {
        key
        value
      }
      createdAt
      updatedAt
    }
  }
`

export const ENABLE_APPLICATION_FOR_ORGANIZATION = `
mutation ApplicationEnabledForOrganization ($applicationId: ID!, $organizationId: ID!) {
  ApplicationEnabledForOrganization (applicationId: $applicationId, organizationId: $organizationId) {
    callbackUrls
    classification
    clientId
    createdAt
    description
    displayName
    id
    name
    permissionKey
    roles {
      createdAt
      description
      displayName
      id
      isLegacyAppManaged
      isLegacyRoleSymLink
      isPermanentUserRole
      name
      resourceId
      updatedAt
    }
    updatedAt
}
}
`

export const DISABLE_APPLICATION_FOR_ORGANIZATION = `
mutation removeApplicationEnabledForOrganization ($applicationId: ID!, $organizationId: ID!) {
  removeApplicationEnabledForOrganization (applicationId: $applicationId, organizationId: $organizationId) {
    callbackUrls
    classification
    clientId
    createdAt
    description
    displayName
    id
    name
    permissionKey
    roles {
      createdAt
      description
      displayName
      id
      isLegacyAppManaged
      isLegacyRoleSymLink
      isPermanentUserRole
      name
      resourceId
      updatedAt
    }
    updatedAt
  }
}
`
