import { defineStore, Store } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import {
  LIST_TENANT_GROUPS,
  LIST_USER_ASSIGNMENT_GROUPS,
  LIST_GROUPS_BY_APP,
  LIST_GROUP_ORGANIZATIONS,
  LIST_GROUP_USERS,
  LIST_GROUPS_BY_APPS_AND_CLASSIFICATION,
  GET_GROUP_BY_ID,
} from '@/graphql/queries/groups'
import {
  Group,
  Pagination,
  Organization,
  User,
} from '@/common/types'

interface ListTenantGroupsResponse {
  data: {
    listTenantGroups: {
      items: Group[]
      pagination: {
        total: number
      }
    }
  }
}

interface ListUserAssignmentGroupsResponse {
  data: {
    listUserAssignmentGroups: {
      items: Omit<Group, 'metadata'>[]
    }
  }
}
interface ListGroupsByAppResponse {
  data: {
    listGroupsByApp: Group[]
  }
}

interface listGroupsByAppsAndClassificationResponse {
  data: {
    listGroupsByAppsAndClassification: {
      items: Group[]
      pagination: Pagination
    }
  }
}

interface GetGroupByIdResponse {
  data: {
    group: Group
  }
}

interface ListGroupOrganizationsResponse {
  data: {
    listAllGroupOrganizations: {
      items: Omit<Organization, 'description' | 'children' | 'parents'>[]
      pagination: Pagination
    }
  }
}
interface ListGroupUsersResponse {
  data: {
    listGroupUsers: {
      items: User[]
      pagination: Pagination
    }
  }
}
interface GroupsState {
  groups: Group[]
  userAssignedGroups: Omit<Group, 'metadata'>[]
  currentGroup: Group | null
  groupOrganizations: Omit<Organization, 'description' | 'children' | 'parents'>[]
  groupUsers: User[]
  groupListPagination: Pagination
  sortField: string
  sortOrder: string
}

type GroupsGetters = {
  getGroups(state: GroupsState): Group[]
  getUserAssignedGroups(state: GroupsState): Omit<Group, 'metadata'>[]
  getSortBy(state: GroupsState): string
  getOrderBy(state: GroupsState): string
  getGroupById(state: GroupsState): (id: string) => Omit<Group, 'metadata'> | undefined
}

interface GroupsActions {
  fetchTenantGroups(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    tenantId: string,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  fetchUserAssignmentsGroups(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  fetchGroupsByApp(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    userContextRoleIds: Array<string>,
    applicationId: string,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<Group[]>
  fetchGroupsByAppsAndClassification(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    userContextRoleIds: Array<string>,
    applicationIds: Array<string>,
    classificationFilter: string,
    groupNameFilter?: string,
    sortBy?: string,
    orderBy?: string,
  ): Promise<Group[]>
  fetchGroupById(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    groupId: string
  ): Promise<Group | null | undefined>
  fetchGroupOrganizations(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    groupId: string,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  fetchGroupUsers(
    this: Store<'groups', GroupsState, GroupsGetters, GroupsActions>,
    groupId: string,
    sortBy?: string,
    orderBy?: string,
    filter?: string,
    filterBy?: string
  ): Promise<void>
  clearGroups(): void
}

export const useGroupsStore = defineStore<
  'groups',
  GroupsState,
  GroupsGetters,
  GroupsActions
>('groups', {
  state: () => ({
    groups: [] as Array<Group>,
    userAssignedGroups: [] as Array<Omit<Group, 'metadata'>>,
    currentGroup: null as Group | null,
    groupOrganizations: [] as Array<Omit<Organization, 'description' | 'children' | 'parents'>>,
    groupUsers: [] as Array<User>,
    sortField: 'name' as string,
    sortOrder: 'ASC' as string,
    groupListPagination: {
      total: 0,
      page: 1,
      pageCount: 0,
      perPage: 10,
    } as Pagination,
  }),
  getters: {
    getGroups: (state) => state.groups,
    getUserAssignedGroups: (state) => state.userAssignedGroups,
    getSortBy: (state) => state.sortField,
    getOrderBy: (state) => state.sortOrder,
    getGroupNameById: (state) => (id: string) => {
      const group = state.groups.find((g) => g.id === id)
      return group ? group.name : ''
    },
    getGroupById: (state) => (id: string) => {
      return state.userAssignedGroups.find((g) => g.id === id)
    },
  },
  actions: {
    async fetchTenantGroups(
      tenantId: string,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<ListTenantGroupsResponse>(LIST_TENANT_GROUPS, {
        tenantId,
        offset: 0,
        limit: 100,
        sortBy: sortBy ?? this.sortField,
        orderBy: orderBy ?? this.sortOrder,
        filter: filter ?? null,
        filterBy: filterBy ?? null,
      })
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.groups = response?.data?.listTenantGroups?.items
    },

    async fetchUserAssignmentsGroups(
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<ListUserAssignmentGroupsResponse>(
        LIST_USER_ASSIGNMENT_GROUPS,
        {
          offset: 0,
          limit: 100,
          sortBy: sortBy ?? this.sortField,
          orderBy: orderBy ?? this.sortOrder,
          filter: filter ?? null,
          filterBy: filterBy ?? null,
        }
      )
      if (sortBy) this.sortField = sortBy
      if (orderBy) this.sortOrder = orderBy
      this.userAssignedGroups = response?.data?.listUserAssignmentGroups?.items
    },
    async fetchGroupsByApp(
      userContextRoleIds: Array<string>,
      applicationId: string,
      groupNameFilter?: string
    ) {
      const response = await fetchRequest<ListGroupsByAppResponse>(LIST_GROUPS_BY_APP, {
        userContextRoleIds,
        appId: applicationId,
        offset: 0,
        limit: 100,
        groupNameFilter: groupNameFilter ?? null,
      })
      this.userAssignedGroups = response?.data?.listGroupsByApp
      return response.data?.listGroupsByApp
    },
    async fetchGroupsByAppsAndClassification(
      userContextRoleIds: Array<string>,
      appIds: Array<string>,
      classificationFilter: string,
      groupNameFilter: string = "",
      sortBy?: string,
    ) {
      const response = await fetchRequest<listGroupsByAppsAndClassificationResponse>(LIST_GROUPS_BY_APPS_AND_CLASSIFICATION, {
        userContextRoleIds,
        appIds,
        classificationFilter,
        groupNameFilter,
        offset: this.groupListPagination.page - 1,
        limit: this.groupListPagination.perPage,
        sortBy: this.sortField,
        orderBy: this.sortOrder
      })
      this.groups = response?.data?.listGroupsByAppsAndClassification.items
      this.groupListPagination.pageCount = response?.data?.listGroupsByAppsAndClassification.pagination.pageCount
      return response.data?.listGroupsByAppsAndClassification.items
    },
    async fetchGroupById(groupId: string) {
      const response = await fetchRequest<GetGroupByIdResponse>(GET_GROUP_BY_ID, {
        id: groupId,
      })

      if (response?.data?.group) {
        this.currentGroup = response.data.group
        return response.data.group
      }

      return undefined
    },
    async fetchGroupOrganizations(
      groupId: string,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<ListGroupOrganizationsResponse>(
        LIST_GROUP_ORGANIZATIONS,
        {
          groupId,
          offset: 0,
          limit: 100,
          sortBy: sortBy ?? this.sortField,
          orderBy: orderBy ?? this.sortOrder,
          filter: filter ?? null,
          filterBy: filterBy ?? null,
        }
      )
      this.groupOrganizations = response?.data?.listAllGroupOrganizations?.items || []
    },

    clearGroups() {
      this.groups = []
      this.userAssignedGroups = []
      this.currentGroup = null
      this.groupOrganizations = []
       this.groupUsers = []
    },
    async fetchGroupUsers(
      groupId: string,
      sortBy?: string,
      orderBy?: string,
      filter?: string,
      filterBy?: string
    ) {
      const response = await fetchRequest<ListGroupUsersResponse>(
        LIST_GROUP_USERS,
        {
          groupId,
          offset: 0,
          limit: 100,
          sortBy: sortBy ?? 'username', // Default to username for users
          orderBy: orderBy ?? 'ASC',
          filter: filter ?? null,
          filterBy: filterBy ?? null,
        }
      )
      this.groupUsers = response?.data?.listGroupUsers?.items || []
    },
  },
})
