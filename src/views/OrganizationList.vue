<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('organizations') }}</h1>
          <p>{{ $t('manageOrganizationAccess') }}</p>
        </div>

        <div class="body-content">
          <div class="toolbar">
            <div class="filter-area">
              <div class="search-row">
                <ion-searchbar
                  placeholder="Search"
                  class="custom"
                  @ionInput="(e) => setSearchTerm(e.target.value)"
                  @ionClear="() => setSearchTerm('')"
                  :debounce="500"
                  :value="organizationStore.searchTerm"
                />
              </div>
              
              <div class="">
                <CustomSelect
                  :selectArray="searchArray"
                  :keyField="'id'"
                  :valueField="'id'"
                  :display="'name'"
                  :placeholderValue="'Filter by Tenant'"
                  :label="'Organization'"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  @select-value="handleTenantFilter"
                  :icon="filterCircleOutline"
                />
              </div>

              <div class="">
                <CustomSelect
                  :selectArray="applicationStore.getApplications"
                  :keyField="'id'"
                  :valueField="'id'"
                  :display="'displayName'"
                  :placeholderValue="'Filter by Application'"
                  :label="'Applications'"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  @selectValue="(value) => setApplication(value)"
                  :icon="filterCircleOutline"
                  :default-selected="
                    applicationStore.getApplications.find(
                      (app) => app.id === organizationStore.selectedApplicationId
                    )
                  "
                />
              </div>

              <div class="">
                <CustomSelect
                  :selectArray="classificationArray"
                  keyField="name"
                  valueField="name"
                  display="displayName"
                  placeholderValue="Filter by Classification"
                  label="Classification"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  @select-value="(value) => setClassification(value)"
                  :icon="filterCircleOutline"
                  :default-selected="
                    selectedClassification
                  "
                />
              </div>
              <div class="">
                <ion-button @click="filterOrganizations()">{{
                  $t('applyFilters')
                }}</ion-button>
              </div>
            </div>
          </div>

          <ion-grid class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => sortValues(value)"
              :actionsColumn="true"
            />

            <OrganizationListTableRow
              v-for="organization in currentOrganizationList"
              :key="organization.id"
              :organization="organization"
              :columns="columns"
            />

            <ion-row v-if="currentOrganizationList.length === 0">
              <ion-col size="8" class="ion-text-center">
                <p>{{ $t('noOrganizationsFound') }}</p>
              </ion-col>
            </ion-row>
          </ion-grid>

          <Pagination
            :totalPages="organizationStore.currentOrganizationListPagination.pageCount"
            :currentPage="organizationStore.currentOrganizationListPagination.page"
            :itemsPerPage="organizationStore.currentOrganizationListPagination.perPage"
            @updateCurrentPage="handleUpdateCurrentPage"
            @updateItemsPerPage="handleUpdateItemPerPage"
          />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { IonPage, IonContent, IonSearchbar, IonRow, IonCol } from '@ionic/vue'
import { filter, filterCircleOutline } from 'ionicons/icons'
import { ref, onMounted, watch, computed } from 'vue'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import OrganizationListTableRow from '@/components/tables/OrganizationListTableRow.vue'
import Pagination from '@/components/shared/Pagination.vue'
import { useApplicationStore } from '@/store/applications'
import i18n from '@/locale/i18n'
const t = i18n.global.t

const organizationStore = useOrganizationsStore()
const authStore = useAuthStore()
const appStore = useAppStore()
const tenantFilter = ref(null)
const applicationStore = useApplicationStore()
const selectedClassification = computed(() => {
  return (
    classificationArray.find(
      (c) => c.name === organizationStore.classificationFilter
    ) || classificationArray[0]
  )
})
const selectedApplication = ref(null)
const selectedTenant = ref(null)
const searchTerm = ref('')

const sortValues = async (columnId) => {
  appStore.setLoading(true)
  await organizationStore.sortByField(columnId)
  appStore.setLoading(false)
}

const searchArray = ref([])
const classificationArray = [
  { id: 1, name: 'virtualTenant', displayName: 'Tenant' },
  { id: 2, name: 'client', displayName: 'Client' },
  { id: 3, name: 'company', displayName: 'Company' },
]

const paginationDetails = {
  total: organizationStore.organizationListPagination.total,
  page: organizationStore.organizationListPagination.page,
  pageCount: organizationStore.organizationListPagination.pageCount,
  perPage: organizationStore.organizationListPagination.perPage,
}

const setSearchTerm = (term) => {
  if (term.length >= 3 || (organizationStore.searchTerm.length > 3)) {
    organizationStore.setSearchTerm(term)
  }
}
const setTenant = (app) => {
  if (!app.id) {
    app = null
  }
  selectedTenant.value = app
}
const setApplication = (app) => {
  organizationStore.setSelectedApplicationId(app?.id || null)
}
const setClassification = (classification) => {
  organizationStore.setSelectedClassification(classification?.name || 'virtualTenant')
}

const filterOrganizations = async (perPage?, page?) => {
  appStore.setLoading(true)
  console.log(selectedClassification.value, organizationStore.searchTerm,organizationStore.selectedApplicationId)
  await organizationStore.fetchOrganizationsByTenantAndApp(
    authStore.getUserContextRoles,
    [authStore.getTenantId],
    organizationStore.selectedApplicationId ? [organizationStore.selectedApplicationId] : null,
    organizationStore.classificationFilter
      ? [organizationStore.classificationFilter]
      : classificationArray.map((c) => c.name),
    organizationStore.searchTerm ? organizationStore.searchTerm : null,
    perPage,
    page - 1
  )
  appStore.setLoading(false)
}

const handleTenantFilter = (value) => {
  tenantFilter.value = value
  setTenant(value)
}
const baseColumns = [
  {
    id: '1',
    displayName: t('name'),
    field: 'displayName',
    size: 1.5,
    sortable: true,
  },
  {
    id: '2',
    displayName: t('description'),
    field: 'description',
    size: 1.5,
    sortable: true,
  },
  {
    id: '3',
    displayName: t('classification'),
    field: 'classification',
    size: 1.5,
    sortable: true,
  },
  {
    id: '4',
    displayName: 'Tenant',
    field: 'tenant.name',
    size: 1.5,
    sortable: true,
  },
  {
    id: '5',
    displayName: t('additionalInfo'),
    field: 'metadata',
    size: 1.5,
    sortable: false,
  },
]
const columns = computed(() => {
  if (tenantFilter.value && Object.keys(tenantFilter.value).length > 0) {
    // hide tenant column if tenant filter applied
    return baseColumns.filter(col => col.field !== 'tenant.name')
  }
  return baseColumns
})

// Create a computed property to ensure reactivity
const currentOrganizationList = computed(() => {
  // TODO: remove tenant filter when listOrganizationsByTenantsAndApps classification filter is fixed
  return (
    organizationStore.getCurrentOrganizationList ||
    organizationStore.currentOrganizationList ||
    []
  ).filter((org) => org.classification !== 'tenant')
})

// Add a watcher for the organization list to debug reactivity
watch(
  () => organizationStore.currentOrganizationList,
  (newList) => {
    console.log('Organization list changed:', newList?.length)
  },
  { deep: true, immediate: true }
)

// Also watch the computed property
watch(
  currentOrganizationList,
  (newList) => {
    console.log('Current organization list computed changed:', newList?.length)
  },
  { deep: true, immediate: true }
)

onMounted(async () => {
  filterOrganizations(
    organizationStore.organizationListPagination.perPage ?? 10,
    organizationStore.organizationListPagination.page ?? 1
  )
  // Fetch applications if not already loaded
  if (!applicationStore.applications.length) {
    await applicationStore.fetchApplications(authStore.getUserContextRoles)
  }
  await organizationStore.fetchOrganizations()
  searchArray.value = authStore.organizations
})

watch(
  () => organizationStore.currentOrganizationListPagination,

  (newPagination) => {
    paginationDetails.total = newPagination.total
    paginationDetails.page = newPagination.page
    paginationDetails.pageCount = newPagination.pageCount
    paginationDetails.perPage = newPagination.perPage
  },

  { deep: true }
)

const handleUpdateCurrentPage = async (page) => {
  organizationStore.organizationListPagination.page = page
  await filterOrganizations(organizationStore.organizationListPagination.perPage, page)
}

const handleUpdateItemPerPage = async (perPage) => {
  if (
    10 === organizationStore.organizationListPagination.perPage &&
    perPage === undefined
  ) {
    return
  }
  if (perPage === undefined) {
    organizationStore.organizationListPagination.perPage = 10
    organizationStore.organizationListPagination.page = 1
    await filterOrganizations(10, 1)
  } else {
    organizationStore.organizationListPagination.perPage = perPage
    organizationStore.organizationListPagination.page = 1
    await filterOrganizations(perPage, 1)
  }
}
</script>

<style scoped>
.search-row {
  width: auto;
  margin: 0px;
}

@media (max-width: 768px) {
  table-header {
    display: none;
  }
}
</style>
