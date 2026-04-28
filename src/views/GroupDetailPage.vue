<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content" class="ion-padding-horizontal">
        <ion-breadcrumbs>
          <ion-breadcrumb href="/groups">
            {{ $t('groups') }}
            <ion-icon slot="separator" :icon="chevronForwardOutline"></ion-icon>
          </ion-breadcrumb>
          <ion-breadcrumb>{{
            groupsStore.currentGroup?.name || $t('groupDetails')
          }}</ion-breadcrumb>
        </ion-breadcrumbs>
        <div class="breadcrumb-container">
          <p class="subtitle">{{ $t('manageGroupDetailsAndMembers') }}</p>
        </div>
      </div>

      <div>
        <ion-grid>
          <ion-row class="ion-align-items-start">
            <ion-col size="12" size-md="3" class="ion-no-padding">
              <ion-grid>
                <ion-row class="ion-padding-top">
                  <ion-col class="ion-no-padding">
                    <GroupBasicDetails :group="groupsStore.currentGroup" />
                  </ion-col>
                </ion-row>
              </ion-grid>
            </ion-col>

            <ion-col size="12" size-md="5">
              <ion-card>
                <ion-card-header>
                  <h4>{{ $t('applications') }}</h4>
                  <p class="ion-padding-bottom ion-text-sm subtitle">
                    {{ $t('enabledApplicationsForGroup') }}
                  </p>
                </ion-card-header>
                <ion-card-content>
                  <ion-grid>
                    <ion-row>
                      <ion-col
                        size="12"
                        size-md="4"
                        size-lg="4"
                        v-for="app in groupsStore.currentGroup?.enabledApplications"
                        :key="app.id"
                      >
                        <div @click="goToApplication(app.id)" class="clickable-app">
                          <ApplicationSelectionItem
                            :id="app.id"
                            :added="false"
                            :label="app.displayName"
                            :icon="icons[IconMap[app.id]]"
                            :checked="true"
                            :disabled="true"
                          />
                        </div>
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                </ion-card-content>
              </ion-card>
              <AssociatedOrganizationsCard
                v-if="groupsStore.currentGroup?.classification === GroupType.Organization"
                class="ion-margin-top"
                :groupId="groupId"
              />
              <AssociatedUsersCard
                v-if="groupsStore.currentGroup?.classification === GroupType.User"
                class="ion-margin-top"
                :groupId="groupId"
              />
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import {
  IonPage,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonBreadcrumbs,
  IonBreadcrumb,
  IonIcon,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardContent,
} from '@ionic/vue'
import { chevronForwardOutline } from 'ionicons/icons'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GroupType } from '@/common/enums'
import { useGroupsStore } from '@/store/groups'
import { useAppStore } from '@/store/app'
import GroupBasicDetails from '@/components/cards/groupDetail/GroupBasicDetails.vue'
import AssociatedOrganizationsCard from '@/components/cards/groupDetail/AssociatedOrganizationsCard.vue'
import AssociatedUsersCard from '@/components/cards/groupDetail/AssociatedUsersCard.vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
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

const route = useRoute()
const router = useRouter()
const groupsStore = useGroupsStore()
const groupId = ref('')

const redirectToUserList = () => {
  router.push({
    name: 'Home',
    query: { groupId: groupId.value },
  })
}

const goToApplication = (id: string) => {
  router.push({ name: 'ApplicationDetail', params: { id } })
}

onMounted(async () => {
  const appStore = useAppStore()
  groupId.value = route.params.id as string
  if (groupId.value) {
    appStore.setLoading(true)
    await groupsStore.fetchGroupById(groupId.value)
    appStore.setLoading(false)
  }
})
</script>

<style scoped>
#page-content {
  padding-top: 1rem;
}
.breadcrumb-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
}
.subtitle {
  margin: 0;
  font-weight: 400;
  font-size: 1rem;
  color: #000000cc;
}
.view-users-button {
  margin-left: auto;
}
h4 {
  font-weight: 400;
  font-size: 1.25rem;
  line-height: 1.5rem;
  color: #000000cc;
  margin: 0 0 0.5rem 0;
}
.clickable-app {
  cursor: pointer;
  height: 100%;
}
</style>
