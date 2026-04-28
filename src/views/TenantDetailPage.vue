<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <ion-breadcrumbs>
            <ion-breadcrumb href="/tenants">
              {{ $t('tenants') }}
              <ion-icon slot="separator" :icon="chevronForwardOutline"></ion-icon>
            </ion-breadcrumb>
            <ion-breadcrumb>{{ tenantStore.currentTenant.displayName }} </ion-breadcrumb>
          </ion-breadcrumbs>
          <div class="toolbar split">
            <p class="subtitle">Manage tenant access</p>
            <!-- View Assigned Users Button -->
            <ion-button class="view-users-button" color="primary">
              {{ $t('viewAssignedUsers') }}
            </ion-button>
          </div>
        </div>

        <div>
          <ion-grid>
            <ion-row class="ion-align-items-start">
              <ion-col size="8" size-md="3" ref="leftContentRef">
                <TenantBasicDetails />
              </ion-col>

              <ion-col size="8" size-md="5" :style="rightColStyle">
                <ApplicationCard
                  :applications="applications"
                  :selectedApplications="applicationsSelected"
                  :subtitle="$t('selectApplicationForThisOrganization')"
                />
              </ion-col>
            </ion-row>

            <ion-row
              v-if="
                tenantStore.currentTenant.virtualTenant &&
                tenantStore.virtualTenantList.length
              "
            >
              <ion-col size="8">
                <ion-card>
                  <ion-card-header>
                    <h4>{{ $t('virtualTenants') }}</h4>
                    <p class="ion-padding-bottom ion-text-sm subtitle">
                      {{ $t('virtualTenantsDescription') }}
                    </p>
                  </ion-card-header>
                  <ion-card-content>
                    <ion-grid class="tableGrid">
                      <TableHeader :columns="columns" :actionsColumn="true" />
                      <VirtualTenantListTableRow
                        v-for="org in tenantStore.virtualTenantList"
                        :key="org.id"
                        :organization="org"
                        :columns="columns"
                      />
                    </ion-grid>
                  </ion-card-content>
                </ion-card>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import TenantBasicDetails from '@/components/cards/tenantDetail/TenantBasicDetails.vue'
import { useTenantsStore } from '@/store/tenants'
import { useAuthStore } from '@/store/auth'
import { useApplicationStore } from '@/store/applications'
import { onBeforeMount, onMounted, ref, nextTick, computed, onUnmounted } from 'vue'
import TableHeader from '@/components/shared/TableHeader.vue'
import ApplicationCard from '@/components/cards/ApplicationCard.vue'
import {
  IonPage,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonButton,
  IonBreadcrumbs,
  IonBreadcrumb,
  IonIcon,
} from '@ionic/vue'

import { chevronForwardOutline } from 'ionicons/icons'

const tenantStore = useTenantsStore()
import VirtualTenantListTableRow from '@/components/tables/VirtualTenantListTableRow.vue'

const columns = [
  { id: '0', displayName: 'Virtual Tenant', size: 3.5, sortable: true, field: 'name' },
  { id: '1', displayName: 'Tenant GUID', size: 4, sortable: true, field: 'id' },
  { id: '2', displayName: '', size: 0.5, sortable: false, field: 'actions' }, // Add this!
]
const applications = ref([])
const applicationsSelected = ref([])

const getSelectedApplications = () => {
  return applications.value.filter((app) => 
    tenantStore.currentTenant.applications.some((tenantApp) => tenantApp.id === app.id)
  )
}

onBeforeMount(async () => {
  if (tenantStore.currentTenant.virtualTenant) {
    await tenantStore.getTenantOrganizations(tenantStore.currentTenant.id)
  }
  const applicationStore = useApplicationStore()
  if (!applicationStore.applications.length) {
    const authStore = useAuthStore()
    await applicationStore.fetchApplications(authStore.getUserContextRoles)
  }
  applications.value = [...applicationStore.getApplications]
  applicationsSelected.value = getSelectedApplications()
})

const leftContentRef = ref<HTMLElement | null>(null)
const rightColHeight = ref<string>('auto')

const setRightColHeight = async () => {
  await nextTick()
  if (leftContentRef.value) {
    const el = leftContentRef.value
    rightColHeight.value = el.offsetHeight + 'px'
    // Fallback: re-measure after 100ms in case child components render async
    setTimeout(() => {
      if (leftContentRef.value) {
        const el2 = leftContentRef.value
        rightColHeight.value = el2.offsetHeight + 'px'
      }
    }, 100)
  }
}

const rightColStyle = computed(() => ({ height: rightColHeight.value }))

onMounted(() => {
  nextTick(() => {
    setRightColHeight()
    window.addEventListener('resize', setRightColHeight)
  })
})
onUnmounted(() => {
  window.removeEventListener('resize', setRightColHeight)
})
</script>

<style scoped>
ion-grid {
  --ion-grid-padding: 0;
}
ion-col {
  padding-top: 0;
}
ion-col:first-child {
  padding-left: 0;
}
ion-col:last-child {
  padding-right: 0;
}
.subtitle {
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.75rem;
  letter-spacing: 0;
  margin: 0;
}
h4 {
  font-weight: 400;
  font-size: 1.25rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
}

.h-100 {
  height: 100%;
  min-height: 0;
}
</style>
