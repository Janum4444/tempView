<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <!-- Header Section -->
        <div class="page-header">
          <h1>{{ $t('roles') }}</h1>
          <p class="page-subtitle">
            {{ $t('roleDescription') }}
          </p>
        </div>

        <!-- Main Card Container -->
        <div class="body-content">
          <div class="toolbar">
            <div class="filter-area">
              <div class="search-row">
                <ion-searchbar
                  v-model="searchTerm"
                  :placeholder="$t('searchByName')"
                  debounce="500"
                  class="custom"
                  @ionInput="handleSearchInput"
                  @ionClear="handleSearchClear"
                ></ion-searchbar>
              </div>
              <div class="filter-item">
                <CustomSelect
                  :selectArray="apps"
                  :keyField="'id'"
                  :valueField="'value'"
                  :display="'name'"
                  :placeholderValue="$t('filterByApp')"
                  :label="'Applications'"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  :selectedValue="selectedApp"
                  @select-value="handleAppFilterChange"
                />
              </div>
              <div class="filter-item">
                <CustomSelect
                  :selectArray="orgs"
                  :keyField="'id'"
                  :valueField="'value'"
                  :display="'name'"
                  :placeholderValue="$t('filterByOrg')"
                  :label="'Organization'"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  :selectedValue="selectedOrg"
                  @select-value="handleOrgFilterChange"
                />
              </div>
              <div class="filter-item">
                <ion-button fill="outline" class="reset-btn" @click="resetFilters">
                  {{ $t('resetFilters') }}
                </ion-button>
              </div>
            </div>
            <div class="filter-actions">
              <ion-button
                color="primary"
                class="create-new-role-btn"
                @click="addUserAccount"
              >
                {{ $t('createNewRole') }}
              </ion-button>
            </div>
          </div>
          <!-- Loading State -->
          <div v-if="loading" class="loading-container">
            <ion-spinner name="crescent"></ion-spinner>
            <p>{{ $t('loadingRoles') || 'Loading roles...' }}</p>
          </div>

          <!-- Error State -->
          <div v-else-if="error" class="error-container">
            <p class="error-message">{{ error }}</p>
            <ion-button @click="getRoles" fill="outline">
              {{ $t('retry') || 'Retry' }}
            </ion-button>
          </div>

          <!-- Empty State -->
          <div v-else-if="!loading && roles.length === 0" class="empty-container">
            <p>{{ $t('noRolesFound') || 'No roles found' }}</p>
          </div>

          <!-- Data Table -->
          <ion-grid v-else class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => sortValues(value)"
              :actionsColumn="true"
              :sortField="sortField"
              :sortOrder="sortOrder"
            />
            <RoleListTableRecordRow
              v-for="role in paginatedRoles"
              :key="role.id"
              :role="role"
              :columns="columns"
            />
          </ion-grid>
          <!-- Pagination -->
          <Pagination
            v-if="!loading && !error && roles.length > 0"
            :totalPages="totalPages"
            :currentPage="currentPage"
            :itemsPerPage="itemsPerPage"
            @updateCurrentPage="updateCurrentPage"
            @updateItemsPerPage="updateItemsPerPage"
          />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script>
import {
  chevronBackOutline,
  chevronForwardOutline,
  caretUpOutline,
  caretDownOutline,
  chevronDownOutline,
  menuOutline,
  arrowUpOutline,
  arrowDownOutline,
} from 'ionicons/icons'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import Pagination from '@/components/shared/Pagination.vue'
import CreateRoleModal from '@/components/modals/role/CreateRoleModal.vue'
import { useRolesStore } from '@/store/roles'
import { mapStores } from 'pinia'
import { useUsersStore } from '@/store/users'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { useApplicationStore } from '@/store/applications'
import RoleListTableRecordRow from '@/components/tables/RoleListTableRecordRow.vue'
import { modalController } from '@ionic/vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import { IonPage, IonContent, IonButton, IonGrid, IonSpinner } from '@ionic/vue'

export default {
  name: 'RolePage',
  data() {
    return {
      searchTerm: '',
      selectedApp: null,
      selectedOrg: null,
      roles: [],
      apps: [],
      orgs: [],
      currentPage: 1,
      itemsPerPage: 10,
      loading: false,
      error: null,
      chevronForwardOutline,
      chevronBackOutline,
      caretUpOutline,
      caretDownOutline,
      sortField: null,
      sortOrder: 'ASC',
      chevronDownOutline,
      menuOutline,
      arrowUpOutline,
      arrowDownOutline,
      isExpanded: false,
      columns: [
        {
          id: '0',
          displayName: this.$t('name'),
          field: 'displayName',
          size: 2.5,
          sortable: true,
        },
        {
          id: '1',
          displayName: this.$t('application'),
          field: 'applications',
          size: 2.5,
          sortable: true,
        },
        {
          id: '2',
          displayName: this.$t('organization'),
          field: 'organizations',
          size: 2,
          sortable: true,
        },
      ],
    }
  },
  computed: {
    ...mapStores(useRolesStore),
    ...mapStores(useUsersStore),
    ...mapStores(useAuthStore),
    ...mapStores(useAppStore),
    ...mapStores(useApplicationStore),

    paginatedRoles() {
      // Client-side pagination since we're filtering all roles
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.roles.slice(start, end)
    },
    totalPages() {
      // Calculate total pages based on filtered roles
      const total = Math.ceil(this.roles.length / this.itemsPerPage)
      return total || 1 // Ensure at least 1 page
    },
  },
  methods: {
    async addUserAccount() {
      const modal = await modalController.create({
        component: CreateRoleModal,
        cssClass: 'xlarge',
        showBackdrop: true,
        componentProps: {
          close: () => modal.dismiss(),
        },
      })
      modal.present()
      modal.onDidDismiss().then(async () => {})
    },
    async getRoles() {
      try {
        this.loading = true
        this.error = null

        // Get user context roles - required for API calls
        const userContextRoleIds = this.authStore.getUserContextRoles
        if (!userContextRoleIds || userContextRoleIds.length === 0) {
          console.warn('No user context roles available')
          this.roles = []
          return
        }

        // Always use filtered API to ensure proper filtering at query level
        const hasAppFilter = !!(this.selectedApp && this.selectedApp.id)
        const hasOrgFilter = !!(this.selectedOrg && this.selectedOrg.id)

        // Ensure we have an application selected (required since clearable is disabled)
        if (!hasAppFilter) {
          console.warn('No application selected, setting default application')
          this.setDefaultApplicationSelection()
          // If still no application after setting default, show error
          if (!this.selectedApp || !this.selectedApp.id) {
            this.error = 'No applications available for role filtering'
            this.roles = []
            return
          }
        }

        const appIds = [this.selectedApp.id]
        const organizationIds = hasOrgFilter ? [this.selectedOrg.id] : null

        await this.rolesStore.fetchRolesByUserContextAppAndOrg(
          userContextRoleIds,
          appIds,
          organizationIds,
          this.searchTerm || undefined, // roleNameFilter
          this.itemsPerPage,
          (this.currentPage - 1) * this.itemsPerPage // offset
        )

        // Get roles from store and apply sorting
        this.roles = [...this.rolesStore.getRoles] // Create copy to avoid mutating store
        this.applySorting()
      } catch (error) {
        console.error('Error fetching roles:', error)
        this.error = 'Failed to fetch roles'
        this.roles = []
      } finally {
        this.loading = false
      }
    },
    sortValues(field) {
      // Toggle sort order if clicking the same field, otherwise default to ASC
      if (this.sortField === field) {
        this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC'
      } else {
        this.sortField = field
        this.sortOrder = 'ASC'
      }

      // Apply sorting to the roles array
      this.applySorting()

      // Reset to first page after sorting
      this.currentPage = 1
    },
    applySorting() {
      if (!this.sortField) return

      this.roles.sort((a, b) => {
        let aValue = this.getSortValue(a, this.sortField)
        let bValue = this.getSortValue(b, this.sortField)

        // Handle null/undefined values
        if (aValue == null && bValue == null) return 0
        if (aValue == null) return 1
        if (bValue == null) return -1

        // Convert to strings for comparison
        aValue = String(aValue).toLowerCase()
        bValue = String(bValue).toLowerCase()

        let comparison = 0
        if (aValue < bValue) {
          comparison = -1
        } else if (aValue > bValue) {
          comparison = 1
        }

        return this.sortOrder === 'ASC' ? comparison : -comparison
      })
    },
    getSortValue(role, field) {
      switch (field) {
        case 'displayName':
          return role.displayName || role.name || ''
        case 'applications':
          // Sort by first application name, or empty string if none
          return role.applications && role.applications.length > 0
            ? (role.applications[0].displayName || role.applications[0].name || '')
            : ''
        case 'organizations':
          // Sort by first organization name, or empty string if none
          return role.organizations && role.organizations.length > 0
            ? (role.organizations[0].displayName || role.organizations[0].name || '')
            : ''
        default:
          return role[field] || ''
      }
    },
    updateCurrentPage(pageOffset) {
      // Pagination component emits 0-based page offset, convert to 1-based page number
      this.currentPage = pageOffset + 1
      // No need to refetch data since we're doing client-side pagination
    },
    updateItemsPerPage(perPage) {
      this.itemsPerPage = perPage
      this.currentPage = 1
      // No need to refetch data since we're doing client-side pagination
    },
    async resetFilters() {

      this.searchTerm = ''
      this.selectedOrg = null
      this.currentPage = 1

      // Reset to default application selection (Asure ID) instead of clearing
      this.setDefaultApplicationSelection()

      // Reload fresh data when all filters are reset
      await this.getRoles()
    },
    async handleAppFilterChange(selected) {
      this.selectedApp = selected
      this.currentPage = 1

      // Always reload when app filter changes (add, remove, or change)
      await this.getRoles()
    },
    async handleOrgFilterChange(selected) {
      this.selectedOrg = selected
      this.currentPage = 1

      // Always reload when org filter changes (add, remove, or change)
      await this.getRoles()
    },
    handleSearchInput(event) {
      // The ion-searchbar already handles debouncing, so we just need to apply the filter
      this.searchTerm = event.target.value
      this.applyFilters()
    },
    handleSearchClear() {
      this.searchTerm = ''
      this.applyFilters()
    },
    async handleSearch() {
      this.currentPage = 1
      this.applyFilters()
    },
    async handleFilterChange() {
      this.currentPage = 1
      this.applyFilters()
    },
    applyFilters() {
      // Apply client-side filtering without refetching from API
      // This is used when we have all roles loaded and just need to filter by search
      let allRoles = this.rolesStore.getRoles

      // Only apply search filter client-side (app/org filters are handled server-side)
      if (this.searchTerm && this.searchTerm.trim()) {
        const searchLower = this.searchTerm.toLowerCase().trim()
        allRoles = allRoles.filter(role =>
          role.displayName?.toLowerCase().includes(searchLower) ||
          role.name?.toLowerCase().includes(searchLower) ||
          role.description?.toLowerCase().includes(searchLower)
        )
      }

      this.roles = [...allRoles] // Create a copy to avoid mutating store data

      // Apply current sorting after filtering
      this.applySorting()

      this.currentPage = 1 // Reset to first page when filters change
    },
    async loadFilterData() {
      try {
        // Load organizations and applications for filters
        await this.authStore.getUserOrganizationAssignments()
        await this.applicationStore.fetchApplications(this.authStore.getUserContextRoles)

        // Map organizations for filter dropdown
        const organizations = this.authStore.organizations || []
        this.orgs = organizations.map((item) => ({
          id: item.id,  // Use actual org ID, not index
          name: item.displayName || item.name,
          value: item.id,
        }))

        // Map applications for filter dropdown
        const applications = this.applicationStore.getApplications || []
        this.apps = applications.map((item) => ({
          id: item.id,
          name: item.displayName || item.name,
          value: item.id,
        }))

        // Set default application selection to "Asure ID" if available
        this.setDefaultApplicationSelection()


      } catch (error) {
        console.error('Error loading filter data:', error)
      }
    },
    setDefaultApplicationSelection() {
      // Look for "Asure ID" application first
      const asureIdApp = this.apps.find(app => {
        const appData = this.applicationStore.getApplicationById(app.id)
        const appName = (appData?.name || appData?.displayName || app.name || '').toLowerCase()
        return appName.includes('asure id') || appName === 'asure id'
      })

      if (asureIdApp) {
        this.selectedApp = asureIdApp

      } else {
        // Fallback: look for applications with identity-related names
        const asureIdFallback = this.apps.find(app => {
          const appData = this.applicationStore.getApplicationById(app.id)
          const appName = (appData?.name || appData?.displayName || app.name || '').toLowerCase()
          return appName.includes('identity') ||
                 appName.includes('user management') ||
                 appName.includes('asure id')
        })

        if (asureIdFallback) {
          this.selectedApp = asureIdFallback
        } 
      }
    },
  },
  async mounted() {
    // Load initial data when component is mounted
    await this.loadFilterData()
    await this.getRoles()
  },
  components: {
    CustomSelect,
    IonPage,
    IonContent,
    IonButton,
    IonGrid,
    IonSpinner,
    Pagination,
    RoleListTableRecordRow,
    TableHeader,
  },
}
</script>
<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.loading-container ion-spinner {
  margin-bottom: 1rem;
}

.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.error-message {
  color: var(--ion-color-danger);
  margin-bottom: 1rem;
  font-weight: 500;
}

.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
  color: var(--ion-color-medium);
}

.toolbar {
  display: flex;
  flex-direction: row;
  gap: 1rem;
  justify-content: space-between;
  margin-bottom: 2.5rem;
  align-items: flex-end;
}

.filter-area {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: flex-start;
  gap: 1rem;
  flex: 1;
}

.search-row {
  width: 300px;
  min-width: 250px;
}

.filter-item {
  min-width: 200px;
}

.filter-actions {
  display: flex;
  align-items: flex-end;
}

.reset-btn {
  height: 40px;
  --border-radius: 6px;
}

.create-new-role-btn {
  height: 40px;
  --border-radius: 6px;
}

@media (max-width: 1200px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .filter-area {
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .search-row {
    width: 100%;
    min-width: auto;
  }

  .filter-item {
    min-width: 180px;
    flex: 1;
  }

  .filter-actions {
    justify-content: flex-end;
  }
}
</style>
