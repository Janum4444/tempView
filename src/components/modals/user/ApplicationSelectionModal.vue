<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ $t('Applications') }}</ion-title>
      <ion-buttons slot="end">
        <ion-icon :icon="closeOutline" class="close" @click="cancel" />
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <div class="ion-padding">
      <ApplicationsStep
        @sectionComplete="(value) => sectionComplete(value.section, value.status)"
        :inApplicationSetup="inApplicationSetup"
        @applicationDetailsProgress="(value) => updateApplicationDetailsProgress(value)"
        :applicationDetailsProgress="applicationDetailsProgress"
        :applicationsSelected="selectedApplications"
        :userApplications="userApplications"
        mode="modify"
      />
    </div>
  </ion-content>
  <ion-footer v-if="props.mode === 'modify'">
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }} </ion-button>
        </div>
        <div class="modal-buttons-right">
          <ion-button color="primary" @click="handleNext">
            {{ complete['applicationSetup'] ? $t('save') : $t('next') }}</ion-button
          >
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>
<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue'
import { useApplicationStore } from '@/store/applications'
import { useAuthStore } from '@/store/auth'
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonTitle,
  IonFooter,
  modalController,
  alertController,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import { ApplicationStep } from '@/common/types'
import ApplicationsStep from './ApplicationsStep.vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useUsersStore } from '@/store/users'
import { useAppStore } from '@/store/app'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const applicationsStore = useApplicationStore()
const applicationsSelected = ref([])
const complete = ref({})
const inApplicationSetup = ref(0)
const applicationDetailsProgress = ref<ApplicationStep[]>([])
const userCreationStore = useUserCreationStore()
const userStore = useUsersStore()
const authStore = useAuthStore()
const appStore = useAppStore()
const props = defineProps({
  applications: {
    type: Array,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'modify',
  },
  applicationsSelected: {
    type: Array,
    default: () => [],
  },
  userApplications: {
    type: Array,
    default: () => [],
  },
})
const selectedApplications = ref([...props.applicationsSelected])
const closeModal = async () => {
  // reset userCreationStore.currentStep to START
  userCreationStore.resetForm()
  complete.value = {}
  inApplicationSetup.value = 0
  await modalController.dismiss()
}

const handleNext = async () => {
  if (
    userCreationStore.getInProgressUserApplications?.length > 0 &&
    complete.value['applications'] &&
    complete.value['applicationSetup'] === undefined
  ) {
    // if this index in updateApplicationDetailsProgress is not complete then return and don't increment inApplicationSetup
    if (
      inApplicationSetup.value >= 1 &&
      applicationDetailsProgress.value.length > 0 &&
      applicationDetailsProgress.value[applicationDetailsProgress.value.length - 1]
        ?.complete !== true
    ) {
      // find the last incomplete step and set to complete if we're on the last step then increment inApplicationSetup
      const lastIncompleteStep = applicationDetailsProgress.value.findIndex(
        (step) => step.complete === false
      )
      // if it's the last step then increment inApplicationSetup
      if (
        lastIncompleteStep === applicationDetailsProgress.value.length - 1 ||
        inApplicationSetup.value === 0
      ) {
        inApplicationSetup.value++
        return
      }
      // else set the last incomplete step to complete
      else {
        applicationDetailsProgress.value[lastIncompleteStep].complete = true
        return
      }
    } else if (inApplicationSetup.value === 0) {
      inApplicationSetup.value++
    }
  } else if (complete.value['applicationSetup']) {
    const tenantId = authStore.getTenantId
    const currentUserId = userStore.getCurrentUser.id
    await userStore.updateUserData(currentUserId, tenantId)
    appStore.addSuccess(
      t('userUpdated', {
        username: userCreationStore.getInProgressUserProfile.username,
      })
    )
  } else if (complete.value['applications']) {
    inApplicationSetup.value++
  }
}
onMounted(async () => {
  if (!applicationsStore.applications.length) {
    const authStore = useAuthStore()
    await applicationsStore.fetchApplications(authStore.getUserContextRoles)
  }
})

const cancel = () => modalController.dismiss(null, 'cancel')

watch(
  selectedApplications,
  (newVal) => {
    if (newVal?.length) {
      applicationsSelected.value = newVal
    }
  },
  { deep: true, immediate: true }
)

const sectionComplete = (section, value) => {
  complete.value[section] = value
}

const updateApplicationDetailsProgress = (value) => {
  applicationDetailsProgress.value = value
}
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
  display: inline-block;
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.close {
  font-size: 26px;
  padding-right: 10px;
}

.modal-content {
  display: flex;
  gap: 2rem;
  max-width: 68.75rem;
  margin: 0 auto;
}

.modal-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 0;
}

.modal-buttons-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-buttons-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

ion-modal {
  --width: 100%;
  --max-width: 75rem;
  --height: 90vh;
  --max-height: 90%;
}
/* Responsive media queries converted too */
@media (max-width: 768px) {
  .modal-buttons {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
    padding: 0.75rem;
  }

  .modal-buttons-left,
  .modal-buttons-right {
    justify-content: center;
    width: 100%;
  }
}

@media (max-width: 1024px) {
  .modal-content {
    flex-direction: column;
    gap: 1.5rem;
    padding: 0 1rem;
  }
}
</style>
