<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('userList') }}</h1>
          <p>{{ $t('userListDescription') }}</p>
        </div>
        <div class="body-content">
          <div class="toolbar">
            <div class="filter-area">
              <div class="ion-margin-top">
                <div class="search-row">
                  <ion-searchbar
                    placeholder="Search by Username"
                    class="custom"
                    @ionClear="
                      (e) => {
                        usersStore.filter = ''
                        refetchUsers()
                      }
                    "
                    v-model="usersStore.filter"
                    @keyup.enter="refetchUsers(true)"
                  />
                </div>
                <ion-note class="ion-no-margin">Press enter to search</ion-note>
              </div>
              <div class="organization-filter">
                <OrganizationFilter
                  @select-value="
                    (value) => {
                      selectedOrganization = value
                    }
                  "
                />
              </div>
            </div>
            <CreateUserButton />
          </div>
          <ion-grid class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => sortValues(value)"
              :actions-column="true"
            />
            <UserListTableRow
              v-for="user in usersStore.getCurrentUserList"
              :key="user.id"
              :user="user"
              :columns="columns"
            />
            <ion-row v-if="usersStore.currentUserList.length === 0">
              <ion-col size="12" class="ion-text-center">
                <p v-if="usersStore.currentUserList.length === 0">No users found.</p>
              </ion-col>
            </ion-row>
          </ion-grid>
          <Pagination
            :totalPages="usersStore.userListPagination.pageCount"
            :currentPage="usersStore.userListPagination.page"
            :itemsPerPage="usersStore.userListPagination.perPage"
            @updateCurrentPage="handleUpdateCurrentPage"
            @updateItemsPerPage="handleUpdateItemPerPage"
          />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import * as XLSX from 'xlsx'
import { useRoute } from 'vue-router'
import { useUsersStore } from '@/store/users'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { IonPage, IonContent, IonSearchbar, IonRow, IonCol, IonGrid } from '@ionic/vue'
import { ref, onMounted, watch } from 'vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import UserListTableRow from '@/components/tables/UserListTableRow.vue'
import Pagination from '@/components/shared/Pagination.vue'
import CreateUserButton from '@/components/buttons/user/CreateUserButton.vue'
import OrganizationFilter from '@/components/shared/OrganizationFilter.vue'

const usersStore = useUsersStore()
const authStore = useAuthStore()
const appStore = useAppStore()
const route = useRoute()

const selectedOrganization = ref(null)
const searchTerm = ref('')
const previousSearchTerm = ref('')

// Consolidate pagination details
const paginationDetails = {
  total: usersStore.userListPagination.total,
  page: usersStore.userListPagination.page,
  pageCount: usersStore.userListPagination.pageCount,
  perPage: usersStore.userListPagination.perPage,
}

const refetchUsers = async (isSearch = false) => {
  appStore.setLoading(true)
  try {
    // Reset to first page if this is a search operation
    if (isSearch) {
      usersStore.userListPagination.page = 1
    }
    
    const orgId = selectedOrganization.value?.id || route.query.organizationId || ''
    const fetchUsersInput = {
      userContextRoleIds: authStore.getUserContextRoles,
      organizationIdFilter: orgId || null,
      usernameFilter: usersStore.filter || null,
      limit: usersStore.userListPagination.perPage,
      offset: usersStore.userListPagination.page - 1,
      sortBy: usersStore.sortField,
      orderBy: usersStore.sortOrder,
    }
    await usersStore.fetchUsers(fetchUsersInput)
  } catch (error) {
    console.error('Error fetching users:', error)
    // The error will already be handled by the GraphQL request layer
    // We just need to ensure loading is turned off
  } finally {
    appStore.setLoading(false)
  }
}

const columns = [
  { id: '0', displayName: '', size: 0.5, sortable: false, field: 'avatar' },
  { id: '1', displayName: 'First Name', size: 1, sortable: true, field: 'firstName' },
  { id: '2', displayName: 'Last Name', size: 1, sortable: true, field: 'lastName' },
  { id: '3', displayName: 'Username', size: 1, sortable: true, field: 'username' },
  { id: '4', displayName: 'Email', size: 3, sortable: true, field: 'email' },
  { id: '5', displayName: 'Status', size: 1, sortable: false, field: 'active' },
]

const handleUpdateCurrentPage = async (page) => {
  usersStore.userListPagination.page = page
  try {
    await refetchUsers()
  } catch (error) {
    console.error('Error updating page:', error)
  }
}

const handleUpdateItemPerPage = async (perPage) => {
  usersStore.userListPagination.perPage = perPage
  usersStore.userListPagination.page = 1 // Reset to first page
  try {
    await refetchUsers()
  } catch (error) {
    console.error('Error updating items per page:', error)
  }
}

const sortValues = async (sort) => {
  appStore.setLoading(true)
  try {
    await usersStore.sortByField(sort)
  } catch (error) {
    console.error('Error sorting users:', error)
  } finally {
    appStore.setLoading(false)
  }
}

const handleClear = () => {
  searchTerm.value = ''
  previousSearchTerm.value = ''
  usersStore.filter = ''
}

const handleSearchInput = (event) => {
  const inputValue = event.detail.value

  // Only update usersStore.filter if user is typing (adding characters)
  // Don't update when backspacing/deleting
  if (inputValue.length >= previousSearchTerm.value.length) {
    usersStore.filter = inputValue
  }

  // Update the previous value for next comparison
  previousSearchTerm.value = inputValue
}

const handleEnterKey = () => {
  // Always update the filter when Enter is pressed, regardless of length comparison
  usersStore.filter = searchTerm.value
  previousSearchTerm.value = searchTerm.value
}

onMounted(async () => {
  appStore.setLoading(true)
  if (route?.query?.organizationId) {
    selectedOrganization.value = { id: route.query.organizationId }
  } else if (usersStore.currentOrganizationId) {
    selectedOrganization.value = { id: usersStore.currentOrganizationId }
  }
  // if org list === 0
  if (usersStore.currentUserList.length === 0) {
    try {
      await refetchUsers()
    } catch (error) {
      console.error('Error on initial load:', error)
    }
  }
  appStore.setLoading(false)
})

watch(
  selectedOrganization,
  async (newValue, oldValue) => {
    if (newValue?.id !== oldValue?.id) {
      usersStore.currentOrganizationId = selectedOrganization.value?.id || ''
      try {
        await refetchUsers()
      } catch (error) {
        console.error('Error refetching users on organization change:', error)
      }
    }
  },
  { deep: true }
)
</script>

<style scoped>
ion-searchbar {
  --placeholder-color: #757575;
  --placeholder-opacity: 1;
  /* Use the same color as in select.scss */
}

.organization-filter {
  width: 28.75rem;
}

@media (max-width: 768px) {
  table-header {
    display: none;
  }
}

ion-chip {
  margin-bottom: 1rem;
}

ion-button.link {
  --background: transparent;
  --color: var(--ion-color-primary);
  --border-color: var(--ion-color-primary);
  --border-width: 1px;
  --border-style: solid;
}

.toolbar {
  row-gap: 0.5rem;
  align-items: center;
}
</style>
