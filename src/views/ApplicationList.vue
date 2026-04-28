<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('applicationList') }}</h1>
          <p>{{ $t('applicationListDescription') }}</p>
        </div>

        <div class="body-content">
          <div class="toolbar split">
            <div class="filter-area">
              <div class="search-row">
                <ion-searchbar
                  :placeholder="$t('searchApplicationName')"
                  class="custom"
                  @ionInput="(e) => filterApplications(e.target.value)"
                  :debounce="500"
                  :value="applicationStore.searchTerm"
                />
              </div>
            </div>
            <ion-button style="float: right" @click="addPermission">
              Create New Permissions
            </ion-button>
          </div>
          <ion-grid class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => sortValues(value)"
              :actionsColumn="true"
            />
            <ApplicationListTableRow
              v-for="application in visibleApplicationList"
              :key="application.id"
              :application="application"
              :columns="columns"
            />
            <ion-row v-if="applicationStore.getApplications.length === 0">
              <ion-col size="8" class="ion-text-center">
                <p v-if="applicationStore.getApplications.length === 0">
                  {{ $t('noApplicationsFound') }}
                </p>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { useApplicationStore } from '@/store/applications'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import {
  IonPage,
  IonContent,
  IonSearchbar,
  IonRow,
  IonCol,
  modalController,
} from '@ionic/vue'
import { ref, onMounted, watch, computed } from 'vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import Pagination from '@/components/shared/Pagination.vue'
import ApplicationListTableRow from '@/components/tables/ApplicationListTableRow.vue'
import PermissionModal from '@/components/modals/permission/PermissionModal.vue'

const appStore = useAppStore()
const authStore = useAuthStore()
const applicationStore = useApplicationStore()
const visibleApplicationList = computed(() =>
  applicationStore.getApplications.map((app) => ({
    ...app,
    applicationType: app.classification === 'LEGACY' ? 'Legacy' : 'Modern',
  }))
)
const paginationDetails = ref(applicationStore.applicationListPagination)
const filterApplications = (searchTerm: string) => {
  applicationStore.setSearchTerm(searchTerm)
}
const sortValues = (sortBy: string) => {
  appStore.setLoading(true)
  applicationStore.setSortBy(sortBy)
  appStore.setLoading(false)
}
async function addPermission() {
  const modal = await modalController.create({
    component: PermissionModal,
    cssClass: 'large',
    showBackdrop: true,
    componentProps: {
      applicationId: visibleApplicationList.value[1].id,
      close: () => modal.dismiss(),
    },
  })
  modal.present()
  modal.onDidDismiss().then(async () => {})
}
const columns = [
  { id: 'name', displayName: 'Name', field: 'name', size: 2, sortable: true },
  {
    id: 'displayName',
    displayName: 'Display Name',
    field: 'displayName',
    size: 1.5,
    sortable: true,
  },
  {
    id: 'applicationId',
    displayName: 'Application ID',
    field: 'clientId',
    size: 2.5,
    sortable: true,
  },
  {
    id: 'applicationType',
    displayName: 'Application Type',
    field: 'applicationType',
    size: 1.5,
    sortable: true,
  },
]
onMounted(async () => {
  appStore.setLoading(true)
  if (applicationStore.applications.length === 0) {
    await applicationStore.fetchApplications(authStore.getUserContextRoles)
  }

  appStore.setLoading(false)
})

defineExpose({
  visibleApplicationList,
  filterApplications,
  sortValues,
})
</script>

<style scoped>
h1 {
  font-family: 'Poppins', sans-serif;
  font-weight: 500;
}
</style>
