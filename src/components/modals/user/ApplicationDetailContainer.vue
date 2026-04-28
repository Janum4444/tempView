<template>
  <ion-segment
    v-if="props.applicationsSelected.length > 0"
    :scrollable="true"
    ref="appSegment"
    v-model="userCreationStore.currentApplication"
  >
    <ion-segment-button
      v-for="app in props.applicationsSelected"
      :key="app"
      :value="app"
      layout="icon-end"
    >
      <ion-label>
        {{ applicationStore.getApplicationNameById(app) }}
      </ion-label>
      <ion-icon
        v-if="
          applicationsSelected.length > 1 &&
          inFlightApplications.find((inFlightApp) => inFlightApp.id === app)?.status === 2
        "
        :icon="checkmarkCircleOutline"
        color="primary"
      />
    </ion-segment-button>
  </ion-segment>
  <div v-for="app in props.applicationsSelected" :key="app" class="segment-content">
    <ApplicationDetails
      v-if="userCreationStore.currentApplication === app"
      :application="app"
      :progress="userCreationStore.getApplicationProgress(app)"
      @updateProgress="
        (progress) => userCreationStore.setApplicationProgress(app, progress)
      "
      @completedApplication="markApplicationComplete"
      :activeSegment="userCreationStore.currentApplication"
      :applicationsSelected="props.applicationsSelected"
      :mode="props.mode"
      @updateStep="$emit('updateStep')"
      :key="app === userCreationStore.currentApplication ? `${app}_1` : `${app}_0`"
    />
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { IonSegment, IonSegmentButton, IonLabel, IonIcon } from '@ionic/vue'
import { checkmarkCircleOutline } from 'ionicons/icons'
import { useApplicationStore } from '@/store/applications'
import { useUserCreationStore } from '@/store/userCreation'
import { onMounted } from 'vue'
import ApplicationDetails from './ApplicationDetails.vue'

const applicationStore = useApplicationStore()
const userCreationStore = useUserCreationStore()
const inFlightApplications = ref(userCreationStore.inProgressUser.applications)
const applicationStatus = ref({})
const appSegment = ref(null)
const props = defineProps({
  applicationsSelected: {
    type: Array as () => Array<string>,
    default: () => [],
  },
  mode: {
    type: String as () => 'create' | 'modify',
    default: 'create',
  },
})
const markApplicationComplete = (applicationId: string) => {
  // set the application complete in userCreationStore
  userCreationStore.setApplicationComplete(applicationId)

  //find index of current application
  const currentIndex = props.applicationsSelected.indexOf(applicationId)

  // set the activeSegment to the next application in the list
  if (currentIndex !== -1 && currentIndex < props.applicationsSelected.length - 1) {
    const nextApp = props.applicationsSelected[currentIndex + 1]

    if (nextApp) {
      userCreationStore.currentApplication = nextApp
    }
  }
}
onMounted(() => {
  props.applicationsSelected.forEach((app) => {
    applicationStatus.value[app] = {
      complete: false,
    }
  })
  userCreationStore.currentApplication = props.applicationsSelected[0] || ''
})
onUnmounted(() => {
  inFlightApplications.value.forEach((app) => (app.status = null))
})
</script>

<style scoped>
.segment-content {
  margin-top: 1rem;
}
ion-segment-button ion-label {
  font-size: 1.25rem;
  text-transform: uppercase !important;
}
ion-modal.large ion-content ion-segment-button ion-label,
ion-modal.xlarge ion-content ion-segment-button ion-label,
ion-modal.xxlarge ion-content ion-segment-button ion-label,
ion-modal.inactivity ion-content ion-segment-button ion-label {
  font-size: 1.1rem;
}

ion-segment {
  gap: 0.2rem;

  /* Padding necessary for box shadow */
  padding-top: 6px;
  padding-left: 2px;
  padding-right: 2px;
}

ion-segment-button {
  --background: #d9d9d9;
  --background-checked: #ffffff;
  border-radius: 0px;
  color: #000000;
  --color-checked: #006c93;
  --border-width: 0;
  --indicator-height: 6px;
  --indicator-color: #94cad1;

  &.segment-button-checked {
    --indicator-color: #006c93;
  }
}

ion-segment-button::part(native) {
  box-shadow: none;
  height: 46px;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

ion-segment-button.segment-button-checked::part(native) {
  box-shadow: 0 -4px 4px rgba(0, 0, 0, 0.2);
}

ion-segment-button.segment-button-checked:first-of-type::part(native) {
  border-radius: 0.25rem 0 0 0 !important;
}

ion-segment-button.segment-button-checked:last-of-type::part(native) {
  border-radius: 0 0.25rem 0 0 !important;
}

ion-segment-button.segment-button-checked ion-label {
  color: #006c93;
  font-weight: 500;
}

ion-segment-button ion-label {
  margin: 0;
  flex: 1;
  text-align: left;
}

ion-segment-button ion-icon {
  margin: 0;
  margin-left: auto;
}

ion-segment-button:first-of-type {
  border-radius: 0.25rem 0 0 0;
}
ion-segment-button:last-of-type {
  border-radius: 0 0.25rem 0 0;
}

ion-segment-button::part(indicator) {
  opacity: 1;
}

ion-segment-button:not(.segment-button-checked)::part(indicator) {
  opacity: 1;
}
</style>
