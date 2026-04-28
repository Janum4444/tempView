export const UPDATE_USER_TENANT_ASSIGNMENT = `
  mutation updateUserTenantAssignment($userId: ID!, $tenantId: ID) {
    updateUserTenantAssignment(userId: $userId, tenantId: $tenantId)
  }
`

export const CREATE_TENANT = `
  mutation createTenant($input: TenantInput!) {
    createTenant(input: $input) {
      id
      cognitoUserpoolId
      name
      displayName
      notificationName
      emailSenderAddress
      logoUrl
      subdomain
      primaryColor
      secondaryColor
      virtualTenant
      active
    }
  }
`

export const UPDATE_TENANT = `
  mutation updateTenant($id: ID!, $input: TenantUpdateInput!) {
    updateTenant(id: $id, input: $input) {
      id
      cognitoUserpoolId
      name
      displayName
      notificationName
      emailSenderAddress
      logoUrl
      subdomain
      primaryColor
      secondaryColor
      virtualTenant
      active
    }
  }
`

export const ADD_ORGANIZATION_TO_TENANT = `
  mutation addOrganizationToTenant($organizationId: ID!, $tenantId: ID!) {
    addOrganizationToTenant(
      organizationId: $organizationId
      tenantId: $tenantId
    ) {
      __typename
      id
      name
      displayName
      classification
      description
      resourceId
      active
      createdAt
      updatedAt
    }
  }
`

export const ADD_APPLICATION_TO_TENANT = `
  mutation addApplicationToTenant($applicationId: ID!, $tenantId: ID!) {
    addApplicationToTenant(applicationId: $applicationId, tenantId: $tenantId) {
      __typename
      id
      name
      displayName
      description
      createdAt
      updatedAt
    }
  }
`

export const REMOVE_APPLICATION_FROM_TENANT = `
  mutation removeApplicationFromTenant($applicationId: ID!, $tenantId: ID!) {
    removeApplicationFromTenant(
      applicationId: $applicationId
      tenantId: $tenantId
    ) {
      __typename
      id
      name
      displayName
      description
      createdAt
      updatedAt
    }
  }
`
