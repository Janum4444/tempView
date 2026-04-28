export const BULK_UPDATE_GROUPS_FOR_USER = `
  mutation bulkUpdateGroupsForUser($userId: ID!, $groupIds: [ID!]!) {
    bulkUpdateGroupsForUser(userId: $userId, groupIds: $groupIds)
  }
`
