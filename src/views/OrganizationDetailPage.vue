<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <ion-breadcrumbs>
          <ion-breadcrumb href="/organizations"
            >{{ $t('organization') }}
            <ion-icon slot="separator" :icon="chevronForwardOutline"></ion-icon>
          </ion-breadcrumb>
          <ion-breadcrumb>{{
            organizationsStore.getCurrentOrganization.displayName
          }}</ion-breadcrumb>
        </ion-breadcrumbs>
        <div class="breadcrumb-container">
          <p class="subtitle">Manage organization access</p>
          <!-- View Assigned Users Button -->
          <ion-button
            class="view-users-button"
            color="primary"
            @click="redirectToUserList"
          >
            {{ $t('viewAssignedUsers') }}
          </ion-button>
        </div>
      </div>
      <div>
        <ion-grid>
          <ion-row class="ion-align-items-start">
            <ion-col size="8" size-md="3" class="ion-no-padding">
              <ion-grid>
                <ion-row class="ion-padding-top">
                  <ion-col class="ion-no-padding">
                    <OrganizationDetailPage />
                  </ion-col>
                </ion-row>
              </ion-grid>
              <ParentOrganizationsCard class="ion-margin-top" :organizationId="organizationId" />
              <ChildOrganizationsCard class="ion-margin-top" :organizationId="organizationId" />
            </ion-col>

            <ion-col size="8" size-md="5">
              <ion-card>
                <ion-card-header>
                  <h4>{{ $t('applications') }}</h4>
                  <p class="ion-padding-bottom ion-text-sm subtitle">
                    {{ $t('selectApplicationForThisOrganization') }}
                  </p>
                </ion-card-header>
                <ion-card-content>
                  <ion-grid>
                    <ion-row>
                      <ion-col
                        size="8"
                        size-md="4"
                        size-lg="4"
                        v-for="app in fullApplicationList.sort((a, b) =>
                          a.displayName.localeCompare(b.displayName)
                        )"
                        :key="app.id"
                      >
                        <ApplicationSelectionItem
                          :id="app.id"
                          :added="false"
                          :label="app.displayName"
                          :icon="icons[IconMap[app.id]]"
                          :checked="isChecked(app.id)"
                          :disabled="isDisabled(app.id)"
                          @checkedChange="(id, checked) => processChange(id, checked)"
                        />
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                </ion-card-content>
              </ion-card>
               
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import OrganizationDetailPage from '@/components/cards/organizationDetail/OrganizationBasicDetails.vue'
import ParentOrganizationsCard from '@/components/cards/organizationDetail/ParentOrganizationsCard.vue'
import ChildOrganizationsCard from '@/components/cards/organizationDetail/ChildOrganizationsCard.vue'
import { useOrganizationsStore } from '@/store/organizations'
import { useApplicationStore } from '@/store/applications'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { IconMap } from '@/common/Applications'
import asure_id from '@/assets/svg/asure-central/asure_id.svg'
import asure_hr from '@/assets/svg/asure-central/asure_hr.svg'
import asure_payroll from '@/assets/svg/asure-central/asure_payroll.svg'
import asure_tlm from '@/assets/svg/asure-central/asure_tlm.svg'
import asure_treasury from '@/assets/svg/asure-central/asure_treasury.svg'
import asure_hireclick from '@/assets/svg/asure-central/asure_hireclick.svg'
import asure_tax from '@/assets/svg/asure-central/asure_tax.svg'
import asure_compliance from '@/assets/svg/asure-central/asure_compliance.svg'
import asure_central from '@/assets/svg/asure-central/asure_central.svg'
import asure_client from '@/assets/svg/asure-central/asure_client.svg'
import asure_integration from '@/assets/svg/asure-central/asure_integration.svg'
import my_asure from '@/assets/svg/asure-central/my_asure.svg'
import asure_account from '@/assets/svg/asure-central/asure_account.svg'
import asure_documents from '@/assets/svg/asure-central/asure_documents.svg'
import asure_taxportal from '@/assets/svg/asure-central/asure_taxportal.svg'
import { chevronForwardOutline } from 'ionicons/icons'
import router from '@/router'
const organizationsStore = useOrganizationsStore()
const applicationsStore = useApplicationStore()
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
const authStore = useAuthStore()
const icons = {
  asure_id,
  asure_hr,
  asure_payroll,
  asure_tlm,
  asure_treasury,
  asure_hireclick,
  asure_tax,
  asure_compliance,
  asure_central,
  asure_client,
  asure_integration,
  my_asure,
  asure_account,
  asure_documents,
  asure_taxportal,
}
const organizationId = ref('')
const fullApplicationList = ref([])
const disabledIds = ref<string[]>([])
const isChecked = (appId: string) => {
  // checked if it's in the enabled list
  const { enabled } = organizationsStore.currentOrganization
  return enabled.some((app) => app.id === appId)
}
const isDisabled = (appId: string) => {
  return disabledIds.value.includes(appId)
}
const processChange = async (appId: string, checked: boolean) => {
  const userContextRoles = authStore.getUserContextRoles
  if (checked) {
    await organizationsStore.enableApplicationForOrganization(
      userContextRoles,
      organizationId.value,
      appId
    )
  } else {
    await organizationsStore.disableApplicationForOrganization(
      userContextRoles,
      organizationId.value,
      appId
    )
  }
}
const redirectToUserList = () => {
  router.push({
    name: 'Home',
    query: { organizationId: organizationId.value },
  })
}
onMounted(async () => {
  const route = useRoute()
  const appStore = useAppStore()
  appStore.setLoading(true)

  organizationId.value = route.params.id as string

  watch(() => route.params.id, async (newId) => {
    if (newId && route.name === 'OrganizationDetail') {
      organizationId.value = newId as string
      await loadOrganizationData(newId as string)
    }
  })

  await loadOrganizationData(organizationId.value)
})

const loadOrganizationData = async (orgId: string) => {
  const appStore = useAppStore()
  appStore.setLoading(true)
  const userContextRoles = authStore.getUserContextRoles
  await organizationsStore.fetchApplicationsForOrganization(
    userContextRoles,
    orgId
  )
  const orgRoles = await organizationsStore.fetchOrganizationRoles(orgId)

  const applicationList = [
    ...organizationsStore.currentOrganization.available,
    ...organizationsStore.currentOrganization.enabled,
  ]

  disabledIds.value = []
  await Promise.all(
    applicationList.map(async (app) => {
      const hasUser = await organizationsStore.organizationHasUserForApp(
        userContextRoles,
        orgId,
        app.id
      )
      if (hasUser) {
        disabledIds.value.push(app.id)
      }
    })
  )
  fullApplicationList.value = applicationList
  appStore.setLoading(false)
}
</script>

<style scoped>
ion-breadcrumb.breadcrumbColor {
  color: #006c93;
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
.breadcrumb-container {
  display: flex;
  justify-content: space-between; /* Align breadcrumb and button to opposite ends */
  align-items: center; /* Vertically align items */
  padding: 0; /* Add some spacing */
}

.view-users-button {
  margin-left: auto; /* Push the button to the extreme right */
}
</style>
