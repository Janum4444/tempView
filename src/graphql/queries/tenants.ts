export const GET_APPLICATIONS = `
  query ListTenantApplications($tenantId: ID!) {
    listTenantApplications(tenantId: $tenantId) {
      items {
        id
        name
        displayName
        description
        roles {
          id
          name
          description
        }
      }
      pagination {
        total
        page
        pageCount
        perPage
      }
    }
  }
`

export const LIST_TENANT_ORGANIZATIONS = `
  query listTenantOrganizations(
    $tenantId: ID!
    $offset: Int
    $limit: Int
    $sortBy: OrganizationSortBy
    $orderBy: OrderBy
    $filter: String
    $filterBy: String
  ) {
    listTenantOrganizations(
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
        displayName
        classification
      }
      # pagination
    }
  }
`

export const GET_TENANT_LIST = `
  query tenants(
    $offset: Int
    $limit: Int
    $filter: String
    $filterBy: String
    $sortBy: TenantSortBy
    $orderBy: OrderBy
  ) {
    tenants(
      offset: $offset
      limit: $limit
      filter: $filter
      filterBy: $filterBy
      sortBy: $sortBy
      orderBy: $orderBy
    ) {
      items {
        id
        name
        displayName
        subdomain
        emailSenderAddress
        roles {
          id
          name
          description
        }
        organizations {
          id
          name
          displayName
        }
        applications {
          id
          name
          displayName
        }
        virtualTenant
        createdAt
        updatedAt
      }
      pagination {
        total
        page
        pageCount
        perPage
      }
    }
  }
`

export const GET_TENANT_BY_ID = `
  query Tenant($tenantId: ID!) {
    tenant(id: $tenantId) {
      id
      cognitoUserpoolId
      logoUrl
      name
      displayName
      subdomain
      emailSenderAddress
      active
      virtualTenant
      organizations {
        id
        name
        displayName
        classification
      }
      applications {
        id
        name
        displayName
      }
      createdAt
      updatedAt
    }
  }
`

