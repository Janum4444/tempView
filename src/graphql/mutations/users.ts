export const CREATE_USER = `
  mutation CreateUser($input: UserInput!) {
    createUser(input: $input) {
      id
      username
      email
      firstName
      lastName
      active
      country
      mobileNumber
      avatar
      createdAt
      updatedAt
    }
  }
`

export const UPDATE_USER = `
  mutation UpdateUser($id: ID!, $input: UserUpdateInput!) {
    updateUser(id: $id, input: $input) {
      id
      username
      email
      firstName
      lastName
      active
      country
      mobileNumber
      avatar
      createdAt
      updatedAt
    }
  }
`

export const ACTIVATE_USER = `
  mutation ActivateUser($id: ID!) {
    activateUser(id: $id) {
      id
      active
    }
  }
`

export const DEACTIVATE_USER = `
  mutation DeactivateUser($id: ID!) {
    deactivateUser(id: $id) {
      id
      active
    }
  }
`

export const DELETE_USER = `
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      id
    }
  }
`

export const ADMIN_FORCE_USER_PASSWORD_RESET = `
  mutation AdminForceUserPasswordReset($username: String!) {
    adminForceUserPasswordReset(username: $username)
  }
`

export const CREATE_USER_WITH_USER_CONTEXT = `
mutation createUserWithRolesAndRules($userContextRoleIds: [ID]!, $input: UserInput!, $roleIds: [ID]!, $rules: [RuleForUserRestrictionsInput], $legacyApplicationRoleInputs: [LegacyApplicationRoleInput]) {
  createUserWithRolesAndRules(userContextRoleIds: $userContextRoleIds, input: $input, roleIds: $roleIds, rules: $rules, legacyApplicationRoleInputs: $legacyApplicationRoleInputs) {
    __typename
    id
    username
    email
    firstName
    lastName
    avatar
    country
    mobileNumber
    passwordHistory
    forcePasswordChange
    verifiedPhoneNumber
    active
    createdAt
    updatedAt
  }
}`

export const UPDATE_USER_WITH_USER_CONTEXT = `
mutation updateUserWithRolesAndRules($userContextRoleIds: [ID]!, $userId: ID!, $input: UserUpdateInput!, $rolesToAdd: [ID], $rolesToRemove: [ID], $rulesToAdd: [RuleForUserRestrictionsInput], $rulesToRemove: [ID], $legacyAppRolesToAdd: [LegacyApplicationRoleInput], $legacyAppRolesToRemove: [ID]) {
  updateUserWithRolesAndRules(userContextRoleIds: $userContextRoleIds, userId: $userId, input: $input, rolesToAdd: $rolesToAdd, rolesToRemove: $rolesToRemove, rulesToAdd: $rulesToAdd, rulesToRemove: $rulesToRemove, legacyAppRolesToAdd: $legacyAppRolesToAdd, legacyAppRolesToRemove: $legacyAppRolesToRemove) {
    __typename
    id
    username
    email
    firstName
    lastName
    avatar
    country
    mobileNumber
    passwordHistory
    forcePasswordChange
    verifiedPhoneNumber
    active
    createdAt
    updatedAt
  }
}`
