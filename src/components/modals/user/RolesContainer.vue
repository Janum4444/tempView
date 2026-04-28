<template>
  <ion-card class="roles-card">
    <ion-card-header>
      <ion-card-title>{{ $t('roles') }}</ion-card-title>
      <p class="subtitle">Select roles that apply to this user.</p>
    </ion-card-header>

    <ion-card-content>
      <RolesTable
        :applicationId="props.application"
        :organizations="organizations"
        :groups="groups"
        @roleChange="(value) => handleRoleChange(value)"
        :key="props.application"
        :isEvolution="isEvoApplication"
      />
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserCreationStore } from '@/store/userCreation'
import RolesTable from '@/components/tables/RolesTable.vue'
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/vue'
import { useApplicationStore } from '@/store/applications'
const props = defineProps({
  application: {
    type: String,
    default: () => '',
  },
})
const emit = defineEmits(['roleChange'])
const activeSegment = ref('')
const userCreationStore = useUserCreationStore()
const applicationSummaryData = computed(() =>
  userCreationStore.getInProgressApplicationById(props.application)
)
const isEvoApplication = ref(false)
const handleRoleChange = (value) => {
  emit('roleChange', value)
}
const applicationStore = useApplicationStore()
const organizations = computed(() => {
  const applicationClientId = applicationStore.getApplicationClientIdById(
    props.application
  )
  if (isEvoApplication.value) {
    return userCreationStore.getVirtualTenantOrganizationsByAppId(props.application) || []
  }
  return applicationSummaryData.value?.organizations || []
})
const groups = computed(() => {
  return applicationSummaryData.value?.groups || []
})
isEvoApplication.value =
  applicationStore.getApplicationClientIdById(props.application) ===
  import.meta.env.VITE_APP_EVOLUTION_CLIENT_ID
</script>

<style scoped>
ion-segment {
  border-bottom: 2px solid #dddddd;
}
ion-segment-button {
  --background: #f0f0f0;
  --background-checked: #ffffff;
  border-radius: 0px;
  color: #000000;
  --border-width: 0;
}
.segment-button-checked ion-label {
  font-weight: 500;
}
</style>
