<template>
  <ion-grid>
    <ApplicationSelection
      :applications="applicationsStore.getApplications"
      :inApplicationSetup="inApplicationSetup"
      @sectionComplete="handleApplicationsChange"
      :onChecked="onChecked"
      :applicationsSelected="applicationsSelected"
      @checkedChange="(value) => onChecked(value.id, value.checked)"
      :mode="mode"
      :userApplications="userApplications"
      v-if="
        inApplicationSetup === 0 || usersStore.getInProgressUserApplications.length === 0
      "
    />
    <div v-for="(app, index) in applicationsSelected" v-else>
      <ApplicationDetails
        v-if="index === inApplicationSetup - 1"
        :key="app.id"
        :application="app"
        @applicationDetailsProgress="
          (value) => $emit('applicationDetailsProgress', value)
        "
        :applicationDetailsProgress="applicationDetailsProgress"
        :activeSegment="app"
      />
    </div>
  </ion-grid>
</template>

<script lang="ts" setup>
import { IonGrid, alertController } from '@ionic/vue'
import ApplicationSelection from './ApplicationSelection.vue'
import ApplicationDetails from './ApplicationDetails.vue'
import { ref, onMounted, watch, computed } from 'vue'
import { useApplicationStore } from '@/store/applications'
import { ApplicationStep } from '@/common/types'
import { useUserCreationStore } from '@/store/userCreation'
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'

const usersStore = useUserCreationStore()
const applicationsStore = useApplicationStore()
const organizationsStore = useOrganizationsStore()
const applicationsSelected = ref([])
const emits = defineEmits(['sectionComplete', 'applicationDetailsProgress'])
const props = defineProps({
  applications: {
    type: Array,
    default: () => [],
  },
  inApplicationSetup: {
    type: Number,
    default: 0,
  },
  applicationDetailsProgress: {
    type: Array as () => ApplicationStep[],
    default: () => [],
  },
  applicationsSelected: {
    type: Array,
    default: () => [],
  },
  userApplications: {
    type: Array,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'create',
    validator: (value: string) => ['create', 'modify'].includes(value),
  },
})
const onChecked = (id, checked) => {

  if (checked) {
    applicationsSelected.value.unshift(id)
  } else {
    applicationsSelected.value = applicationsSelected.value.filter(
      (appId) => appId !== id
    )
  }
}

const handleApplicationsChange = (newVal) => {
  const value = newVal.length > 0
  emits('sectionComplete', { section: 'applications', status: value })
}
const handleApplicationSelectionComplete = async () => {
  const selectedApps = applicationsStore.getApplications?.filter((app) =>
    applicationsSelected.value.includes(app.id)
  )
  usersStore.createUserData('applications', applicationsSelected)
}

watch(
  applicationsSelected,
  (newVal) => {
    handleApplicationsChange(newVal)
  },
  { deep: true }
)

watch(
  props.applicationsSelected,
  (newVal) => {
    if (props.applicationsSelected?.length) {
      applicationsSelected.value = props.applicationsSelected
    }
  },
  { deep: true, immediate: true }
)

watch(
  () => props.applicationDetailsProgress,
  (newVal) => {
    if (
      props.applicationDetailsProgress.length > 0 &&
      props.applicationDetailsProgress[props.applicationDetailsProgress.length - 2]
        ?.complete &&
      inApplicationSetup.value === applicationsSelected.value.length
    ) {
      emits('sectionComplete', { section: 'applicationSetup', status: true })
    }
  },
  { deep: true }
)

const inApplicationSetup = computed(() => props.inApplicationSetup)

watch(inApplicationSetup, (newVal) => {
  if (newVal == 1) {
    handleApplicationSelectionComplete()
  }
})

onMounted(async () => {
  if (!applicationsStore.applications.length) {
    const authStore = useAuthStore()
    await applicationsStore.fetchApplications(authStore.getUserContextRoles)
  }
})
defineExpose({
  applicationsSelected,
  inApplicationSetup,
  handleApplicationsChange,
  onChecked,
})
</script>

<style scoped lang="scss">
// filepath: /Users/pmercier/git/asure.identity.management/src/components/modals/user/ApplicationsStep.vue
ion-grid {
  --ion-grid-gap: 1rem;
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
