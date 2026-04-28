<template>
  <ion-row>
    <ion-col size="8" size-lg="2.5">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ $t('Applications') }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <div class="info-box">
            <ion-grid>
              <ion-row>
                <ion-col size=".5">
                  <ion-icon
                    :icon="informationCircleOutline"
                    color="primary"
                    size="large"
                  ></ion-icon
                ></ion-col>
                <ion-col size="6" offset=".25">
                  <div>
                    <p>{{ $t('applicationSelectionInfo') }}</p>
                    <p></p>
                    <p>{{ $t('forEachSelectedApplication') }}</p>
                    <p>{{ $t('organizationSelectInfo') }}</p>
                    <p>{{ $t('roleSelectionInfo') }}</p>
                    <p>{{ $t('userLimitationInfo') }}</p>
                  </div>
                </ion-col>
              </ion-row>
            </ion-grid>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-col>
    <ion-col size="8" size-lg="5.5">
      <ion-card class="selections-card">
        <ion-card-header>
          <ion-card-title>{{ $t('selectApplications') }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-grid>
            <ion-row>
              <ion-col
                size="8"
                size-md="4"
                size-lg="4"
                v-for="app in applicationsStore.getApplicationsForUserCreation?.sort((a, b) =>
                  a.displayName.localeCompare(b.displayName)
                )"
                :key="app.id"
              >
                <ApplicationSelectionItem
                  :id="app.id"
                  :added="false"
                  :label="app.displayName"
                  :icon="icons[IconMap[app.id]]"
                  :checked="
                    props.applicationsSelected.includes(app.id) ||
                    props.userApplications.includes(app.id)
                  "
                  @checkedChange="(id, checked) => onChecked(id, checked)"
                  :isDisabled="isDisabled(app.id)"
                />
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>
    </ion-col>
  </ion-row>
</template>
<script lang="ts" setup>
import {
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
} from '@ionic/vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import { informationCircleOutline } from 'ionicons/icons'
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
import { ref, onMounted, watch } from 'vue'
import { useApplicationStore } from '@/store/applications'
import { useAuthStore } from '@/store/auth'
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
const applicationsStore = useApplicationStore()
const applicationsSelected = ref([])
const emits = defineEmits(['checkedChange'])
const props = defineProps({
  applications: {
    type: Array,
    default: () => [],
  },
  applicationsSelected: {
    type: Array,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'create',
    validator: (value: string) => ['create', 'modify'].includes(value),
  },
  userApplications: {
    type: Array,
    default: () => [],
  },
})
const onChecked = (id, checked) => {
  emits('checkedChange', { id, checked })
}
const isDisabled = (id) => {
  if (props.mode === 'modify' && props.userApplications.includes(id)) {
    return true
  }
  return false
}
onMounted(async () => {
  if (!applicationsStore.applicationsForUserCreation.length) {
    const authStore = useAuthStore()
    await applicationsStore.fetchApplicationsForUserCreation(authStore.getUserContextRoles)
  }
})
watch(
  props.applicationsSelected,
  (newVal) => {
    if (props.applicationsSelected?.length) {
      applicationsSelected.value = props.applicationsSelected
    }
  },
  { deep: true, immediate: true }
)
</script>

<style scoped lang="scss">
// filepath: /Users/pmercier/git/asure.identity.management/src/components/modals/user/ApplicationsStep.vue
ion-grid {
  --ion-grid-gap: 1rem;
  margin: 0 auto;
  width: 90%;
}
ion-modal.xxlarge ion-content ion-col {
  padding: 0 !important;
}
ion-modal.xxlarge ion-content ion-row ion-col:nth-child(odd) {
  padding-right: 2rem !important;
}
ion-modal.xxlarge ion-content ion-card-content ion-col {
  height: 6rem;
  padding-bottom: 1.75rem !important;
}
ion-modal.xxlarge ion-content ion-card.selections-card ion-card-content ion-row ion-col,
ion-modal.xxlarge
  ion-content
  ion-card.selections-card
  ion-card-content
  ion-row
  ion-col:nth-child(odd) {
  padding-right: 1.25rem !important;
}
ion-modal.xxlarge ion-content ion-card.selections-card ion-card-content ion-row ion-col {
  padding-right: 0 !important;
}
.info-box {
  padding: 1rem;
  background-color: rgb(0, 188, 212, 0.1);
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  height: 100%;
  font-size: 1.25rem;
  color: #005b7a;
}
.info-box p {
  font-size: 1rem;
}
.info-box p {
  display: inline-block;
  margin-bottom: 1.5rem;
}
</style>
