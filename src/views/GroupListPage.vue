<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div class="page-header">
        <h1>{{ $t('groupList') }}</h1>
        <p>{{ $t('groupListDescription') }}</p>
      </div>
      <div class="body-content">
        <div class="toolbar">
          <div class="filter-area">
            <CustomSelect
              :selectArray="groupTypeFilterOptions"
              keyField="key"
              valueField="value"
              display="key"
              placeholder-value="Filter By Group Type"
              :icon="filterCircleOutline"
              style="width: fit-content"
              @select-value="(value) => (selectedGroupTypeFilter = value.value)"
            />
            <CustomSelect
              :selectArray="applicationsFiltersOptions"
              keyField="id"
              valueField="name"
              display="name"
              placeholder-value="Filter By Application"
              :icon="filterCircleOutline"
              style="width: fit-content"
              @select-value="(value) => (selectedApplicationFilter = value.id)"
            />
          </div>

          <IonButton>Create New Group</IonButton>
        </div>
        <IonGrid class="tableGrid">
          <TableHeader
            :columns="columns"
            @update:sort="
              (field) => {
                groupsStore.sortField = field
                groupsStore.sortOrder = groupsStore.sortOrder === 'ASC' ? 'DESC' : 'ASC'
              }
            "
            :actionsColumn="true"
            style="flex-wrap: nowrap"
          />
          <GroupsListTableRow
            v-if="groups.length"
            v-for="group in groups"
            :key="group.id"
            :group="group"
            :columns="columns"
          />
          <IonRow v-else>
            <IonCol size="8" class="ion-text-center">
              <p>No groups found.</p>
            </IonCol>
          </IonRow>
        </IonGrid>
        <Pagination
          :totalPages="groupsStore.groupListPagination.pageCount"
          :currentPage="groupsStore.groupListPagination.page"
          :itemsPerPage="groupsStore.groupListPagination.perPage"
          @updateCurrentPage="(page) => (groupsStore.groupListPagination.page = page)"
          @updateItemsPerPage="
            (perPage) => {
              groupsStore.groupListPagination.page = 1
              groupsStore.groupListPagination.perPage = perPage
            }
          "
        />
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { GroupType } from '@/common/enums'
import CustomSelect from '@/components/shared/CustomSelect.vue'

import Pagination from '@/components/shared/Pagination.vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import GroupsListTableRow from '@/components/tables/GroupsListTableRow.vue'
import { useAppStore } from '@/store/app'
import { useApplicationStore } from '@/store/applications'
import { useAuthStore } from '@/store/auth'
import { useGroupsStore } from '@/store/groups'
import { IonPage, IonContent, IonButton, IonGrid, IonRow, IonCol } from '@ionic/vue'
import { filterCircleOutline } from 'ionicons/icons'
import { computed, onMounted, ref, watch } from 'vue'

const appStore = useAppStore()
const applicationsStore = useApplicationStore()
const authStore = useAuthStore()
const groupsStore = useGroupsStore()

const selectedApplicationFilter = ref<string | null>(null)
const selectedGroupTypeFilter = ref<GroupType | null>(null)

const applicationsFiltersOptions = computed(() => applicationsStore.applications)
const groupTypeFilterOptions = computed(() =>
  Object.entries(GroupType).map(([key, value]) => ({
    key,
    value,
  }))
)
const groups = computed(() => {
  return groupsStore.groups.map((group) => ({
    id: group.id,
    name: group.name,
    classification: group.classification,
    applicationName: group.enabledApplications
      .map((application) => application.name)
      .join(', '),
    createdAt: group.createdAt ? new Date(group.createdAt).toLocaleDateString() : 'N/A',
    updatedAt: group.updatedAt ? new Date(group.updatedAt).toLocaleDateString() : 'N/A',
  }))
})
const applications = computed(() =>
  selectedApplicationFilter.value
    ? [selectedApplicationFilter.value]
    : applicationsStore.applications.map((application) => application.id)
)
const page = computed(() => groupsStore.groupListPagination.page)
const perPage = computed(() => groupsStore.groupListPagination.perPage)
const sortField = computed(() => groupsStore.sortField)
const sortOrder = computed(() => groupsStore.sortOrder)

const columns = [
  { id: 'uuid', displayName: 'UUID', size: 1.5, sortable: true, field: 'id' },
  { id: '0', displayName: 'Name', size: 1.5, sortable: true, field: 'name' },
  { id: '1', displayName: 'Type', size: 1, sortable: true, field: 'classification' },
  {
    id: '2',
    displayName: 'Application',
    size: 1.5,
    sortable: true,
    field: 'applicationName',
  },
  { id: 'createdAt', displayName: 'Created At', size: 1, sortable: true, field: 'createdAt' },
  { id: 'updatedAt', displayName: 'Updated At', size: 1, sortable: true, field: 'updatedAt' },
  { id: '3', displayName: '', size: 0.5, sortable: false, field: 'actions' },
]

watch(
  [
    selectedApplicationFilter,
    selectedGroupTypeFilter,
    page,
    perPage,
    sortField,
    sortOrder,
  ],
  async (newVal) => {
    appStore.setLoading(true)
    const sortField = newVal[4]
    const sortOrder = newVal[5]

    await groupsStore.fetchGroupsByAppsAndClassification(
      authStore.getUserContextRoles,
      applications.value,
      selectedGroupTypeFilter.value,
      '',
      sortField,
      sortOrder
    )
    appStore.setLoading(false)
  }
)

onMounted(async () => {
  appStore.setLoading(true)
  if (applicationsStore.applications.length === 0) {
    await applicationsStore.fetchApplicationsForUserCreation(
      authStore.getUserContextRoles
    )
  }

  await groupsStore.fetchGroupsByAppsAndClassification(
    authStore.getUserContextRoles,
    applications.value,
    selectedGroupTypeFilter.value,
    ''
  )
  appStore.setLoading(false)
})
</script>
<style scoped>
ion-content {
  --padding-top: 2rem;
  --padding-start: 2rem;
  --padding-bottom: 2rem;
  --padding-end: 2rem;

  .page-header {
    /* border: 1px solid red; */
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    h1 {
      margin: 0;
      font-family: 'Poppins';
      font-weight: 500;
      font-size: 1.5rem;
      line-height: 2rem;
    }
    p {
      margin: 0;
      font-weight: 400;
      font-size: 1rem;
      line-height: 1.75rem;
    }
  }
  .body-content {
    .toolbar {
      .filter-area {
        display: flex;
        flex-direction: row;
        gap: 1.25rem;
      }
    }
  }
}
</style>
