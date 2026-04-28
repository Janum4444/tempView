<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('tenantList') }}</h1>
          <p>{{ $t('tenantListDescription') }}</p>
        </div>
        <div class="body-content">
          <div class="toolbar">
            <div class="search-row">
              <ion-searchbar
                :placeholder="t('searchByName')"
                class="custom"
                @ionInput="(e) => filterTenants(e.target.value)"
                @ionClear="() => filterTenants('')"
                :debounce="500"
                :value="tenantsStore.filter"
              />
            </div>
          </div>
          <ion-grid class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => sortValues(value)"
              :actionsColumn="true"
            />
            <TenantListTableRow
              v-for="tenant in tenantsStore.currentTenantList"
              :key="tenant.id"
              :tenant="tenant"
              :columns="columns"
            />
            <ion-row v-if="tenantsStore.getTenants.length === 0">
              <ion-col size="8" class="ion-text-center">
                <p v-if="tenantsStore.getTenants.length === 0">
                  {{ $t('noTenantFound') }}
                </p>
              </ion-col>
            </ion-row>
          </ion-grid>
          <Pagination
            :totalPages="tenantsStore.tenantListPagination.pageCount"
            :currentPage="tenantsStore.tenantListPagination.page"
            :itemsPerPage="tenantsStore.tenantListPagination.perPage"
            @updateCurrentPage="handleUpdateCurrentPage"
            @updateItemsPerPage="handleUpdateItemPerPage"
          />
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
// TODO: when new queries are available, add FilterBy and Filter params

import { useAppStore } from '@/store/app'
import {
  IonPage,
  IonContent,
  IonSearchbar,
  IonRow,
  IonCol,
  IonGrid,
  IonTitle,
  IonCardSubtitle,
  modalController,
} from '@ionic/vue'
import { ref, onMounted, watch } from 'vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import TenantListTableRow from '@/components/tables/TenantListTableRow.vue'
import Pagination from '@/components/shared/Pagination.vue'
import { useTenantsStore } from '@/store/tenants'
import i18n from '@/locale/i18n'

const t = i18n.global.t
const tenantsStore = useTenantsStore()
const appStore = useAppStore()

// Use reactive variables for pagination details - we don't need ref here
const paginationDetails = {
  total: tenantsStore.tenantListPagination.total,
  page: tenantsStore.tenantListPagination.page,
  pageCount: tenantsStore.tenantListPagination.pageCount,
  perPage: tenantsStore.tenantListPagination.perPage,
}

watch(
  () => tenantsStore.tenantListPagination,
  (newPagination) => {
    // Update local pagination object
    paginationDetails.total = newPagination.total
    paginationDetails.page = newPagination.page
    paginationDetails.pageCount = newPagination.pageCount
    paginationDetails.perPage = newPagination.perPage
  },
  { deep: true }
)

const refetchTenants = async () => {
  appStore.setLoading(true)
  await tenantsStore.updatePageInformation()
  appStore.setLoading(false)
}

const columns = [
  { id: '0', displayName: 'Name', size: 2, sortable: true, field: 'name' },
  {
    id: '1',
    displayName: 'Display Name',
    size: 1.5,
    sortable: true,
    field: 'displayName',
  },

  // TODO: will sort by tenant ID when it's supported, ID-3885
  { id: '2', displayName: 'Tenant ID', size: 2, sortable: false, field: 'id' },
  // TODO: will sort by tenant ID when it's supported, ID-3885
  { id: '3', displayName: 'Subdomain', size: 2, sortable: false, field: 'subdomain' },
  { id: '4', displayName: '', size: 0.5, sortable: false, field: 'actions' }, // Add this!
]

const sortValues = async (colField) => {
  appStore.setLoading(true)
  await tenantsStore.sortByField(colField)
  appStore.setLoading(false)
}

const filterTenants = async (searchTerm) => {
  appStore.setLoading(true)
  await tenantsStore.filterBySearch(
    searchTerm ? searchTerm.toLowerCase() : '',
    'displayName'
  )
  appStore.setLoading(false)
}

onMounted(async () => {
  appStore.setLoading(true)
  await tenantsStore.initialFetchTenants()
  appStore.setLoading(false)
})

const handleUpdateCurrentPage = (page) => {
  tenantsStore.tenantListPagination.page = page
  refetchTenants()
}

const handleUpdateItemPerPage = (perPage) => {
  tenantsStore.tenantListPagination.perPage = perPage
  tenantsStore.tenantListPagination.page = 1
  refetchTenants()
}
</script>
<style scoped>
.search-bar {
  width: 50%;
}

@media (max-width: 768px) {
  table-header {
    display: none;
  }
}
</style>
