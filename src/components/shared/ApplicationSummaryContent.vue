<template>
  <div class="ion-flex-row">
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
  </div>
  <ion-accordion-group expand="inset">
    <!-- Organizations Accordion -->
    <ion-accordion
      v-for="org in applicationSummaryData?.organizations"
      :key="org.id"
      :value="org.id"
    >
      <ion-item slot="header">
        <ion-label>{{ org.displayName }}</ion-label>
      </ion-item>
      <div class="" slot="content">
        <ion-grid>
          <ion-row>
            <ion-col size="4"><ion-label>Roles</ion-label></ion-col>
            <ion-col size="4"
              ><ion-label class="exclusions">Exclusions</ion-label></ion-col
            >
          </ion-row>
          <ion-row class="bgWhite">
            <ion-col size="4" class="mb-4">
              <div class="mb-4 rolesCol">
                <ul>
                  <li
                    v-for="role in applicationSummaryData.roles.filter(
                      (role) =>
                        role?.organization?.id === org.id ||
                        role?.organizations?.some((roleOrg) => roleOrg.id === org.id) ||
                        role?.tenants?.some((tenant) => tenant.id === org.id)
                    )"
                    :key="role.id"
                  >
                    {{ role.displayName }}
                  </li>
                </ul>
              </div></ion-col
            >
            <ion-col size="4" class="exclusions"
              ><ul>
                <li v-for="exclusion in orgExclusions(org)" :key="exclusion.id">
                  {{ exclusion.displayName }}
                </li>
              </ul></ion-col
            >
          </ion-row>
        </ion-grid>
      </div>
    </ion-accordion>

    <!-- Groups Accordion -->
    <ion-accordion
      v-for="group in applicationSummaryData?.groups"
      :key="group.id"
      :value="group.id"
    >
      <ion-item slot="header">
        <ion-label>{{ group.name }}</ion-label>
      </ion-item>
      <div class="" slot="content">
        <ion-grid>
          <ion-row>
            <ion-col size="4"><ion-label>Roles</ion-label></ion-col>
            <ion-col size="4"
              ><ion-label class="exclusions">Exclusions</ion-label></ion-col
            >
          </ion-row>
          <ion-row class="bgWhite">
            <ion-col size="4" class="mb-4">
              <div class="mb-4 rolesCol">
                <ul>
                  <li
                    v-for="role in applicationSummaryData.roles.filter(
                      (role) =>
                        role?.group?.id === group.id ||
                        role?.groups?.some((roleGroup) => roleGroup.id === group.id)
                    )"
                    :key="role.id"
                  >
                    {{ role.displayName }}
                  </li>
                </ul>
              </div></ion-col
            >
            <ion-col size="4" class="exclusions"
              ><ul>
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
</template>

<script setup>
import { useUserCreationStore } from '@/store/userCreation'
import { AdditionalUserInformation } from '@/common/enums'
import {
  IonAccordion,
  IonAccordionGroup,
  IonItem,
  IonLabel,
  IonCol,
  IonGrid,
  IonRow,
  IonChip,
} from '@ionic/vue'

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
  const exclusions = applicationSummaryData.exclusions?.filter((exclusion) =>
    org?.children.some((child) => child.id === exclusion.id)
  )
  return exclusions
}
const groupExclusions = (group) => {
  const exclusions = applicationSummaryData.exclusions?.filter((exclusion) =>
    group?.children?.some((child) => child.id === exclusion.id)
  )
  return exclusions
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
  padding-top: 8px;
  padding-bottom: 8px;
}
.rolesCol {
  border-right: 1px solid #bababa;
}
.exclusions {
  color: #a50b11;
}
</style>
