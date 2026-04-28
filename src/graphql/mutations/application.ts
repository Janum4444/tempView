export const CREATE_PERMISSION = `
  mutation createPermission($input: PermissionInput!) {
    createPermission(input: $input) {
      __typename
      id
      name
      description
      createdAt
      updatedAt
    }
  }
`
