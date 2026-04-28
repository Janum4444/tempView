export const UPDATE_APPLICATION = `
  mutation updateApplication($id: ID!, $input: ApplicationUpdateInput!) {
    updateApplication(id: $id, input: $input) {
      __typename
      id
      name
      displayName
      description
      clientId
      callbackUrls
      createdAt
      updatedAt
    }
  }
`

export const DELETE_PERMISSION = `
mutation removePermissionFromApplication($permissionId: ID!, $applicationId: ID!) {
  removePermissionFromApplication(
    permissionId: $permissionId
    applicationId: $applicationId
  ) {
    __typename
    id
    name
    description
    # application
    createdAt
    updatedAt
  }
}
`