<template>
  <ion-card>
    <ion-card-content>
      <div>
        <ion-card-title>{{ $t('summary') }}</ion-card-title>
        <p class="subtitle">{{ $t('summaryHeaders') }}</p>
        <div class="user-info-banner">
          <ion-icon :icon="personCircleOutline" class="user-icon" />
          <div class="user-details">
            <ion-label class="user-label">{{ $t('username') }}</ion-label>
            <ion-label class="user-value">{{
              userStore.getActiveUser.username || userStore.getInProgressUserProfile.username
            }}</ion-label>
          </div>
        </div>
      </div>
      <div class="summary-container">
        <div class="ion-flex-row chip-row" v-if="applicationSummaryData.metadata">
          <ion-chip
            v-for="dataPoint in applicationSummaryData.metadata"
            :key="dataPoint.key"
            class="m-1"
            :color="getColor(dataPoint.value)"
          >
            <ion-label
              >{{ AdditionalUserInformation[dataPoint.key] }}:
              {{ dataPoint.value }}</ion-label
            >
          </ion-chip>
        </div>
        <ion-accordion-group
          v-for="org in applicationSummaryData.organizations"
          :key="org.id"
          :value="org.id"
          expand="inset"
        >
          <ion-accordion :key="org.id" :value="org.id">
            <ion-item slot="header">
              <ion-label>{{ org.displayName }}</ion-label>
            </ion-item>
            <div class="" slot="content">
              <ion-grid>
                <ion-row>
                  <ion-col size="4"><ion-label class="header">Roles</ion-label></ion-col>
                  <ion-col size="4"
                    ><ion-label class="exclusions header">Exclusions</ion-label></ion-col
                  >
                </ion-row>
                <ion-row class="bgWhite">
                  <ion-col size="4" class="mb-4">
                    <div class="mb-4 rolesCol">
                      <ul>
                        <li
                          v-for="role in applicationSummaryData.roles.filter(
                            (role) =>
                              role.organization?.id.includes(org.id) ||
                              role?.organizations?.some((org) => org.id === org.id)
                          )"
                          :key="role.id"
                        >
                          {{ role.displayName }}
                        </li>
                      </ul>
                    </div></ion-col
                  >
                  <ion-col size="4" class="exclusions"
                    ><ul class="exclusions">
                      <li v-for="exclusion in orgExclusions(org)" :key="exclusion.id">
                        {{ `${exclusion.displayName} - ${exclusion.description}` }}
                      </li>
                    </ul></ion-col
                  >
                </ion-row>
              </ion-grid>
            </div>
          </ion-accordion>
        </ion-accordion-group>

        <!-- Groups Accordion -->
        <ion-accordion-group
          v-for="group in applicationSummaryData.groups"
          :key="group.id"
          :value="group.id"
          expand="inset"
        >
          <ion-accordion :key="group.id" :value="group.id">
            <ion-item slot="header">
              <ion-label>{{ group.name }}</ion-label>
            </ion-item>
            <div class="" slot="content">
              <ion-grid>
                <ion-row>
                  <ion-col size="4"><ion-label class="header">Roles</ion-label></ion-col>
                  <ion-col size="4"
                    ><ion-label class="exclusions header">Exclusions</ion-label></ion-col
                  >
                </ion-row>
                <ion-row class="bgWhite">
                  <ion-col size="4" class="mb-4">
                    <div class="mb-4 rolesCol">
                      <ul>
                        <li
                          v-for="role in applicationSummaryData.roles.filter(
                            (role) =>
                              role.group?.id === group.id ||
                              role?.groups?.some((grp) => grp.id === group.id)
                          )"
                          :key="role.id"
                        >
                          {{ role.displayName }}
                        </li>
                      </ul>
                    </div></ion-col
                  >
                  <ion-col size="4" class="exclusions"
                    ><ul class="exclusions">
                      <li v-for="exclusion in groupExclusions(group)" :key="exclusion.id">
                        {{ exclusion.displayName }}
                      </li>
                    </ul></ion-col
                  >
                </ion-row>
              </ion-grid>
            </div>
          </ion-accordion>
        </ion-accordion-group>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup>
import { useUserCreationStore } from '@/store/userCreation'
import { AdditionalUserInformation } from '@/common/enums'
import {
  IonCard,
  IonCardContent,
  IonAccordion,
  IonAccordionGroup,
  IonItem,
  IonLabel,
  IonCol,
  IonGrid,
  IonRow,
  IonCardTitle,
  IonChip,
  IonIcon,
} from '@ionic/vue'
import { personCircleOutline } from 'ionicons/icons'

const userStore = useUserCreationStore()
// Fetch application summary data from the store

// get this application
const props = defineProps({
  application: {
    type: String,
    required: true,
  },
})
const applicationSummaryData = userStore.getInProgressApplicationById(props.application)

const orgExclusions = (org) => {
  const exclusions = applicationSummaryData?.exclusions ?? []
  return exclusions
    .map((e) => e?.organization ?? e) // normalize to the org object
    .filter((exOrg) => {
      if (!exOrg?.id) return false
      // direct match
      if (exOrg.id === org.id) return true
      // org has children and the excluded org is one of them
      if (org?.children?.some?.((c) => c?.id === exOrg.id)) return true
      // excluded org lists this org as a parent
      if (exOrg?.parents?.some?.((p) => p?.id === org.id)) return true
      // tolerate composite ids like "orgId:vtId"
      if (exOrg.id?.includes?.(org.id) || org.id?.includes?.(exOrg.id)) return true
      return false
    })
}

const groupExclusions = (group) => {
  const exclusions = applicationSummaryData?.exclusions ?? []
  return exclusions
    .map((e) => e?.organization ?? e)
    .filter((exOrg) => {
      if (!exOrg?.id) return false
      // if groups carry org children, show exclusions for those
      if (group?.children?.some?.((c) => c?.id === exOrg.id)) return true
      return false
    })
}

const getColor = (data) => {
  if (data === true) {
    return 'success'
  } else if (data === false) {
    return 'danger'
  }
  return 'medium'
}
</script>

<style scoped lang="scss">
.summary-container {
  display: flex;
  flex-direction: column;
  margin-top: 1rem;
}
ion-accordion ion-item {
  font-size: 1.25rem;
  --background: #f0f0f0;
  --border-width: 0px;
  --border-color: transparent;
  --border-radius: 0px;
  margin-bottom: 0;
}
ion-grid {
  padding: 0px;
  border-top: 1px solid rgb(189, 189, 189);
}
ion-row {
  padding: 0.5rem 1rem;
  background-color: #ececec;
}
ion-col {
  padding-top: 4px;
  padding-bottom: 4px;
}
ion-row.bgWhite {
  background-color: #ffffff;
}
ion-col.mb-0 {
  padding-left: 0px;
}
ul {
  padding-left: 0px;
  list-style-type: none;
}
ul.exclusions,
ion-label.exclusions {
  padding-left: 1rem;
}
li {
  padding: 0.5rem 0;
  font-size: 1rem;
}
.rolesCol {
  border-right: 1px solid #bababa;
}
.exclusions {
  color: #a50b11;
}
ion-accordion-group {
  margin: 0 0 1rem 0;
}
h1 {
  margin-top: 2rem;
}
.chip-row {
  margin-bottom: 1rem;
}
.user-info-banner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  background-color: var(--ion-color-light);
  border-radius: 0.5rem;
  margin: 1rem 0;
  border: 1px solid var(--ion-color-light-shade);

  .user-icon {
    font-size: 1.75rem;
    color: var(--ion-color-primary);
  }

  .user-details {
    display: flex;
    flex-direction: column;

    .user-label {
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.05rem;
      font-weight: 600;
      color: var(--ion-color-medium);
    }

    .user-value {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--ion-color-dark);
      line-height: 1.1;
      text-transform: lowercase !important;
    }
  }
}
ion-modal.xxlarge ion-content ion-label.header {
  font-size: 1.25rem;
  font-weight: 500;
}
</style>
