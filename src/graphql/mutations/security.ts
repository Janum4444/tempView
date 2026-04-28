export const CREATE_PASSWORD_AUTH_CONFIG = `
  mutation createPasswordAuthConfig($input: PasswordAuthConfigUpdateInput!) {
    createPasswordAuthConfig(input: $input) {
      __typename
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
`

export const UPDATE_PASSWORD_AUTH_CONFIG = `
  mutation updatePasswordAuthConfig(
    $id: ID!
    $input: PasswordAuthConfigUpdateInput!
  ) {
    updatePasswordAuthConfig(id: $id, input: $input) {
      __typename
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
`

export const ACTIVATE_MFA_CONFIG = `
  mutation activateMfaAuthConfig($id: ID!) {
    activateMfaAuthConfig(id: $id) {
      __typename
      id
      name
      active
    }
  }
`

export const DEACTIVATE_MFA_CONFIG = `
  mutation deactivateMfaAuthConfig($id: ID!) {
    deactivateMfaAuthConfig(id: $id) {
      __typename
      id
      name
      active
    }
  }
`

export const UPDATE_TENANT_ASSIGNMENT_FOR_MFA_CONFIG = `
  mutation updateTenantAssignmentForMfaAuthConfig(
    $tenantId: ID!
    $mfaAuthConfigId: ID!
  ) {
    updateTenantAssignmentForMfaAuthConfig(
      tenantId: $tenantId
      mfaAuthConfigId: $mfaAuthConfigId
    )
  }
`

export const BULK_UPDATE_ORGS_FOR_MFA_AUTH_CONFIG = `
  mutation bulkUpdateOrgsForMfaAuthConfig(
    $mfaAuthConfigId: ID!
    $orgIds: [ID!]!
  ) {
    bulkUpdateOrgsForMfaAuthConfig(
      mfaAuthConfigId: $mfaAuthConfigId
      orgIds: $orgIds
    )
  }
`

export const BULK_UPDATE_USERS_FOR_MFA_AUTH_CONFIG = `
  mutation bulkUpdateUsersForMfaAuthConfig(
    $mfaAuthConfigId: ID!
    $userIds: [ID!]!
  ) {
    bulkUpdateUsersForMfaAuthConfig(
      mfaAuthConfigId: $mfaAuthConfigId
      userIds: $userIds
    )
  }
`

export const SAVE_MFA_AUTH_CONFIG = `
  mutation saveMfaAuthConfig(
    $assignedTenantId: ID
    $mfaAuthConfigId: ID!
    $mfaAuthConfigInput: MfaAuthConfigUpdateInput
    $orgIds: [ID!]!
    $userIds: [ID!]!
  ) {
    saveMfaAuthConfig(
      assignedTenantId: $assignedTenantId
      mfaAuthConfigId: $mfaAuthConfigId
      mfaAuthConfigInput: $mfaAuthConfigInput
      orgIds: $orgIds
      userIds: $userIds
    )
  }
`

export const UPDATE_MFA_AUTH_CONFIG = `
  mutation updateMfaAuthConfig($id: ID!, $input: MfaAuthConfigUpdateInput!) {
    updateMfaAuthConfig(id: $id, input: $input) {
      __typename
      id
      active
      cascade
      name
      createdAt
      updatedAt
    }
  }
`
