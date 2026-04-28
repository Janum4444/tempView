<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('jitList') }}</h1>
          <p>{{ $t('jitListDescription') }}</p>
        </div>
        <div class="body-content">
          <div class="toolbar">
            <div class="filter-area">
              <!-- there's currently no way to search by tenant or application-->
              <!-- <div class="search-row">
                <ion-searchbar
                  placeholder="Search by Tenant ID"
                  class="custom"
                  @ionInput="(e) => console.log('search', e.target.value)"
                  :debounce="500"
                />
              </div>
            -->
              <div class="">
                <CustomSelect
                  :selectArray="jitStore.getMigrationApplications"
                  :keyField="'externalClientApplicationId'"
                  :valueField="'externalClientApplicationId'"
                  :display="'externalClientApplicationName'"
                  :placeholderValue="'Filter by Application'"
                  :label="'Applications'"
                  :searchable="true"
                  :clearable="true"
                  :full-width="true"
                  @selectValue="(value) => setApplication(value)"
                  :icon="filterCircleOutline"
                />
              </div>
            </div>
            <AddNewRequestButton />
          </div>

          <ion-grid class="tableGrid">
            <TableHeader
              :columns="columns"
              @update:sort="(value) => console.log('value', value)"
              :sortable="false"
              :actionsColumn="true"
            />
            <JitListTableRow
              v-for="migration in visibleMigrations"
              :key="migration.id"
              :migration="migration"
              :columns="columns"
            />

            <ion-row v-if="visibleMigrations?.length === 0">
              <ion-col size="12" class="ion-text-center">
                <p data-testid="no-migrations" v-if="visibleMigrations?.length === 0">
                  {{ $t('noMigrationFound') }}
                </p>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>
        <ion-infinite-scroll
          threshold="100px"
          v-if="jitStore.hasNext"
          @ionInfinite="loadMoreData"
        >
          <ion-infinite-scroll-content
            loading-spinner="bubbles"
            loading-text="Loading more data..."
          >
          </ion-infinite-scroll-content>
        </ion-infinite-scroll>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { useJitStore } from '@/store/jit'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import {
  IonPage,
  IonContent,
  IonRow,
  IonCol,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
} from '@ionic/vue'
import { ref, onMounted, watch, computed } from 'vue'
import TableHeader from '@/components/shared/TableHeader.vue'

import JitListTableRow from '@/components/tables/JitListTableRow.vue'
import AddNewRequestButton from '@/components/buttons/migration/AddNewRequestButton.vue'
import { filterCircleOutline } from 'ionicons/icons'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { useApplicationStore } from '@/store/applications'

const jitStore = useJitStore()
const authStore = useAuthStore()
const appStore = useAppStore()
const applicationStore = useApplicationStore()
const selectedApplication = ref(null)
const columns = [
  {
    id: '1',
    displayName: 'Name',
    size: 2,
    sortable: false,
    field: 'name',
  },
  {
    id: '1',
    displayName: 'Application',
    size: 2,
    sortable: false,
    field: 'externalClientApplicationName',
  },
  { id: '2', displayName: 'Origin URI', size: 2, sortable: false, field: 'originUri' },
  {
    id: '3',
    displayName: 'Start Date',
    size: 0.5,
    sortable: false,
    field: 'jitStartDate',
  },
  {
    id: '4',
    displayName: 'End Date',
    size: 0.5,
    sortable: false,
    field: 'jitTerminationDate',
  },
]
const visibleMigrations = ref([])
const setApplication = (app) => {
  if (!app.externalClientApplicationId) {
    app = null
  }
  selectedApplication.value = app
}
watch(
  () => selectedApplication.value,
  async (newApp) => {
    appStore.setLoading(true)
    if (newApp) {
      visibleMigrations.value = await jitStore.fetchMigrationsByApplicationId(
        newApp.externalClientApplicationId
      )
    } else {
      const tenantId = authStore.getTenantId
      await jitStore.fetchMigrations(tenantId)
    }
    appStore.setLoading(false)
  }
)
watch(
  () => jitStore.currentMigrationList,
  (newList) => {
    visibleMigrations.value = newList
  },
  { immediate: true } // Ensure the watcher runs immediately on component mount
)

const loadMoreData = async (event: any) => {
  console.log('Loading more data...')
  await jitStore.fetchMoreMigrations()
  event.target.complete()
}

onMounted(async () => {
  appStore.setLoading(true)
  const tenantId = authStore.getTenantId
  // are there migrations in the store for this tenant already?
  if (!jitStore.migrationsForTenant(tenantId)) {
    await jitStore.fetchMigrations(tenantId)
  }
  visibleMigrations.value = jitStore.currentMigrationList
  if (jitStore.applications.length === 0) await jitStore.fetchJitApplications()
  appStore.setLoading(false)
})
</script>
<style scoped lang="scss">
ion-searchbar {
  --placeholder-color: #757575;
  --placeholder-opacity: 1; /* Use the same color as in select.scss */
}
.search-row {
  width: 40%;
}

.table-row {
  border-bottom: 1px solid #ccc;
  padding: 10px 0;
}

.ion-label {
  font-weight: bold;
}

@media (max-width: 768px) {
  table-header {
    display: none;
  }
}
ion-accordion {
  background-color: #ffffff;
  ion-item {
    --background: #ffffff;
    --border-width: 0px;
    border-radius: 8px;
  }
}
.virtual {
  text-transform: uppercase;
}
</style>
