<template>
  <ion-grid>
    <ion-row>
      <ion-col size="8" size-lg="2.5">
        <ion-card>
          <ion-card-header>
            <ion-card-title>{{ $t('userData') }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list v-if="userProfile">
              <ion-item v-for="key in userDataOrder" :key="key">
                <ion-label>
                  <span>{{ $t(key.toString()) }}:</span>
                  <span class="value">{{ userProfile[key] }}</span>
                </ion-label>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>
      </ion-col>
      <ion-col>
        <ion-accordion-group>
          <ion-accordion v-for="app in userApplications" :key="app.id">
            <ion-item slot="header">
              <div class="accordian-header">
                <h1>{{ getApplicationName(app.id) }}</h1>
                <div>
                  <span
                    >Roles <ion-badge>{{ app.roles.length }}</ion-badge></span
                  >
                  <span
                    >User Settings
                    <ion-badge>{{
                      app.metadata ? Object.keys(app?.metadata).length : 0
                    }}</ion-badge></span
                  ><span>
                    Assigned
                    <ion-badge>{{ getAssignedOrganizations(app) }}</ion-badge></span
                  >
                  <span
                    >Excluded
                    <ion-badge>{{ getExcludedOrganizations(app) }}</ion-badge></span
                  >
                </div>
              </div>
            </ion-item>
            <div slot="content">
              <ApplicationSummaryContent :application="app.id" />
            </div>
          </ion-accordion>
        </ion-accordion-group>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script lang="ts" setup>
import {
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonBadge,
  IonAccordionGroup,
  IonAccordion,
  IonItem,
  IonLabel,
  IonCard,
  IonCardTitle,
  IonCardHeader,
  IonCardContent,
  IonList,
} from '@ionic/vue'
import { ref } from 'vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useApplicationStore } from '@/store/applications'
import ApplicationSummaryContent from '@/components/shared/ApplicationSummaryContent.vue'
import i18n from '@/locale/i18n'
const t = i18n.global.t
const applicationStore = useApplicationStore()
const userStore = useUserCreationStore()
const userApplications = userStore.getInProgressUserApplications
const props = defineProps({
  mode: {
    type: String,
    default: 'create',
    validator: (value: string) => ['create', 'modify'].includes(value),
  },
})
const userDataOrder = ['username', 'firstName', 'lastName', 'email', 'phoneNumber']
const userProfile = userStore.getInProgressUserProfile
function getAssignedOrganizations(app) {
  const application = userStore.getInProgressApplicationById(app.id)
  return application?.organizations?.length || 0
}

function getExcludedOrganizations(app) {
  const application = userStore.getInProgressApplicationById(app.id)
  return application?.exclusions?.length || 0
}

function getApplicationName(app) {
  return applicationStore.getApplicationNameById(app)
}

</script>
<style scoped lang="scss">
ion-grid {
  --ion-grid-gap: 1rem;
  --ion-grid-gap: 1rem;
}
ion-modal.xxlarge ion-content ion-col {
  padding: 0 !important;
  padding: 0 !important;
}
ion-modal.xxlarge ion-content ion-col:first-child {
  padding-right: 2rem !important;
  padding-right: 2rem !important;
}
ion-grid.tableGrid ion-row.headerRow,
eaderRow,
ion-grid.tableGrid ion-row {
  font-size: 0.875rem;
  font-size: 0.875rem;
}
ion-grid.tableGrid ion-row {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  padding-bottom: 0.5rem;
}
ion-grid.tableGrid ion-row ion-col:last-child {
  text-align: left;
  text-align: left;
}

ul {
  padding-left: 0px;
  list-style-type: none;
  column-count: 2;
  column-gap: 1rem;
  column-gap: 1rem;
}
li {
  padding: 0;
  padding: 0;
}
.rolesCol {
  border-right: 1px solid #bababa;
  border-right: 1px solid #bababa;
}
.section {
  min-height: 40%;
  border: 1px solid #ccc;
  border-radius: 12px;
  padding: 1rem;
  margin-top: 1rem;
  margin-top: 1rem;
}
.section h1 {
  font-size: 1.2rem;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  margin: 0;
}
.section.assigned {
  background-color: rgba(var(--ion-color-success-rgb), 0.1);
  border-color: var(--ion-color-success);
  border-color: var(--ion-color-success);
}
.section.assigned h1 {
  color: var(--ion-color-success);
  color: var(--ion-color-success);
}
.section.exclusions {
  background-color: rgba(var(--ion-color-danger-rgb), 0.1);
  border-color: var(--ion-color-danger);
  border-color: var(--ion-color-danger);
}
.section.exclusions h1 {
  color: var(--ion-color-danger);
  color: var(--ion-color-danger);
}
ion-badge {
  border-radius: 50%;
  width: 1rem;
  height: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  --padding-end: 10px;
  --padding-start: 10px;
  --padding-top: 10px;
  --padding-bottom: 10px;
  border: 1px solid #ccc;
}
.user h1 {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 2rem;
}
ion-grid {
  padding-left: 0;
  padding-right: 0;
  margin-top: 1rem;
  margin-top: 1rem;
}
div[slot='content'] ion-accordion {
  background-color: #ffffff;
  background-color: #ffffff;
}
div[slot='content'] {
  padding: 0.5rem 2rem;
  padding: 0.5rem 2rem;
}
ion-accordion ion-item {
  --border-radius: 0;
  --border-width: 1px;
  --border-color: #dddddd;
  --border-style: solid;
}
div.accordian-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
div.accordian-header div {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 0.5rem;
}
div.accordian-header div span {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.25rem;
}
ion-label span {
  font-weight: 500;
  margin-right: 0.5rem;
}
ion-card-title:only-child {
  margin-bottom: 0.5rem;
}
</style>
