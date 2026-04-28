<template>
  <BaseModal
    :title="getStepTitle()"
    :confirm-close="shouldConfirmClose"
    :close-confirm-message="'Your setup is not complete. Closing this modal will result in the loss of all unsaved data.'"
    @close="closeModal"
  >
    <template #content>
      <div class="modal-content">
        <!-- Basic Profile Step -->
        <BasicProfileStep
          v-if="step === ProfileStepperStep.START"
          @sectionComplete="
            (value) => onProfileSectionComplete(value.section, value.status)
          "
        />

        <!-- Application Selection Step -->
        <ApplicationSelection
          :applications="applicationsStore.getApplicationsForUserCreation"
          :applicationsSelected="applicationsSelected"
          @checkedChange="(value) => onChecked(value.id, value.checked)"
          :mode="props.mode as 'create' | 'modify'"
          :userApplications="props.userApplications"
          v-if="step === ProfileStepperStep.APPLICATIONS"
        />

        <!-- Application Detail Container -->
        <ApplicationDetailContainer
          v-if="step === ProfileStepperStep.REVIEW"
          :applicationsSelected="applicationsSelected"
          @applicationsComplete="
            () => {
              applicationsComplete = true
            }
          "
          :mode="props.mode as 'create' | 'modify'"
          ref="applicationDetailContainerRef"
        />
      </div>
    </template>

    <template #footer>
      <div class="footer-buttons">
        <TextButton :text="$t('cancel')" @click="closeModal" />
        <div class="footer-buttons-right">
          <ion-button
            v-if="
              (props.mode === 'create' && step > ProfileStepperStep.START) ||
              (props.mode === 'modify' && step > ProfileStepperStep.APPLICATIONS)
            "
            fill="outline"
            @click="goBack"
          >
            {{ $t('back') }}
          </ion-button>
          <ion-button
            @click="handleApplicationNext"
            :disabled="isApplicationNextDisabled"
            v-if="applicationsInProgress"
            >Next</ion-button
          >

          <ion-button
            color="primary"
            @click="handleNext"
            v-if="!applicationsInProgress"
            :disabled="isDisabled"
          >
            {{ getButtonText() }}
          </ion-button>

          <ion-button
            v-if="props.mode === 'modify' && step > ProfileStepperStep.APPLICATIONS"
            color="primary"
            @click="saveData"
            :disabled="!userCreationStore.areAllApplicationsCompleted"
          >
            {{ $t('submit') }}
          </ion-button>
        </div>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { IonButton, modalController, alertController } from '@ionic/vue'
import ApplicationSelection from './ApplicationSelection.vue'
import BasicProfileStep from './BasicProfileStep.vue'
import { useApplicationStore } from '@/store/applications'
import { useAppStore } from '@/store/app'
import { useUserCreationStore } from '@/store/userCreation'
import ApplicationDetailContainer from './ApplicationDetailContainer.vue'
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import i18n from '@/locale/i18n'
import BaseModal from '../BaseModal.vue'
import TextButton from '@/components/buttons/user/TextButton.vue'
import { useRolesStore } from '@/store/roles'

const t = i18n.global.t
const applicationsStore = useApplicationStore()
const userCreationStore = useUserCreationStore()
const authStore = useAuthStore()
const appStore = useAppStore()
const rolesStore = useRolesStore()

const props = defineProps({
  mode: {
    type: String,
    required: true,
    validator: (value: string) => ['create', 'modify'].includes(value),
    default: 'create',
  },
  userApplications: {
    type: Array,
    required: false,
    default: () => [],
  },
  startStep: {
    type: Number,
    required: false,
    default: ProfileStepperStep.START,
  },
  appsSelected: {
    type: Array,
    required: false,
  },
})

const step = ref(props.startStep)
const applicationsSelected = ref([])
const applicationsComplete = ref(false)
const profileSectionComplete = ref({
  profile: false,
  password: false,
})

const shouldConfirmClose = computed(() => {
  return !!(
    userCreationStore.getInProgressUserProfile ||
    userCreationStore.getInProgressUserApplications.length > 0
  )
})
const applicationsInProgress = computed(() => {
  if (step.value !== ProfileStepperStep.REVIEW) return false

  const currentApp = userCreationStore.currentApplication
  if (!currentApp) return false

  const appIds =
    Array.isArray(applicationsSelected.value) && applicationsSelected.value.length > 0
      ? applicationsSelected.value
      : (userCreationStore.getInProgressUserApplications || []).map((a: any) => a.id)

  const currentIndex = appIds.indexOf(currentApp)
  const progress = userCreationStore.getApplicationProgress(currentApp) || []
  const currentStep = userCreationStore.getApplicationCurrentStep(currentApp) ?? 0
  const isOnLastStepOfCurrentApp =
    progress.length > 0 && currentStep >= progress.length - 1

  // In progress if NOT on the last step of the current app, OR if there are more apps to follow
  return !isOnLastStepOfCurrentApp || currentIndex < appIds.length - 1
})

// NEW: true when every selected/in-progress application is at the last or second-to-last step
const allAppsAtPenultimateOrLast = computed(() => {
  // derive app ids to check (prefer explicit selection, otherwise use in-progress apps)
  const appIds =
    Array.isArray(applicationsSelected.value) && applicationsSelected.value.length > 0
      ? applicationsSelected.value
      : (userCreationStore.getInProgressUserApplications || []).map((a: any) => a.id)

  if (!Array.isArray(appIds) || appIds.length === 0) return false

  for (const id of appIds) {
    const progress = userCreationStore.getApplicationProgress(id) || []
    if (progress.length === 0) return false
    const currentStepIndex = userCreationStore.getApplicationCurrentStep(id) ?? 0
    const lastIndex = progress.length - 1
    // require current to be >= (lastIndex - 1) => last or second-to-last
    if (currentStepIndex !== lastIndex) return false
  }
  return true
})

const getStepTitle = () => {
  switch (step.value) {
    case ProfileStepperStep.START:
      return props.mode === 'create' ? t('createUser') : t('editUserProfile')
    case ProfileStepperStep.APPLICATIONS:
      return t('selectApplications')
    case ProfileStepperStep.REVIEW:
      return t('configureApplications')
    default:
      return t('userSetup')
  }
}

const getButtonText = () => {
  // If we're on REVIEW, only show "submit" when all apps are at penultimate or last step
  if (step.value === ProfileStepperStep.REVIEW) {
    return allAppsAtPenultimateOrLast.value ? t('submit') : t('next')
  }
  switch (step.value) {
    case ProfileStepperStep.START:
      return t('next')
    case ProfileStepperStep.APPLICATIONS:
      return t('next')
    default:
      return t('next')
  }
}

const closeModal = async () => {
  // user setup is incomplete closing this modal will lose all your information
  userCreationStore.resetForm(props.mode === 'modify' ? false : true)
  rolesStore.clearRoles()
  modalController.dismiss()
}

const onProfileSectionComplete = (section: string, status: boolean) => {
  profileSectionComplete.value[section] = status
}

const isDisabled = computed(() => {
  if (step.value === ProfileStepperStep.START) {
    return !profileSectionComplete.value.profile || !profileSectionComplete.value.password
  } else if (step.value === ProfileStepperStep.APPLICATIONS) {
    return !applicationsSelected || applicationsSelected?.value?.length === 0
  } else if (step.value === ProfileStepperStep.REVIEW) {
    // Submit should NOT be disabled if any app is marked for removal (status === 3)
    // or if all apps are marked for removal
    if (props.mode === 'modify') {
      // If at least one app is in progress or marked for removal, allow submit
      const inProgressOrRemoved =
        userCreationStore.inProgressUser.applications.some(
          (app) => app.status === 1 || app.status === 2 || app.status === 3
        ) || !userCreationStore.doAnyApplicationsHaveActiveCurrentStep
      return !inProgressOrRemoved
    }
    // For create mode, allow if all completed OR if all are at least in progress and finished their sub-steps
    return (
      !userCreationStore.applicationsCompleted &&
      userCreationStore.doAnyApplicationsHaveActiveCurrentStep
    )
  }
  return false
})

const onChecked = async (id: string, checked: boolean) => {
  if (checked) {
    applicationsSelected.value.unshift(id)
    userCreationStore.createApplicationSummaryObject(id)
    // For modify mode: mark as selected but complete by default. If the user
    // makes changes later, other interactions should mark it as in-progress.
    if (props.mode === 'modify') {
      userCreationStore.setApplicationStatus(id, 2) // selected / complete
      userCreationStore.setApplicationComplete &&
        userCreationStore.setApplicationComplete(id)
    } else {
      userCreationStore.setApplicationStatus(id, 1) // selected / in-progress
    }
    return
  }

  applicationsSelected.value = applicationsSelected.value.filter((appId) => appId !== id)

  if (applicationsStore.applicationIsClassic(id)) {
    // Keep legacy app, but wipe it so saveLegacyUserInformation posts empty orgs/roles/metadata
    if (props.mode === 'modify') {
      // Mark for removal, wipe selections, but do NOT disable submit
      userCreationStore.setApplicationStatus(id, 3) // deselected / to be removed
      userCreationStore.deselectClassicApplication(id)
    } else {
      // remove application from userCreationStore inProgressUser
      userCreationStore.removeApplicationSummaryObject(id)
    }
  } else {
    // Modern apps can be removed entirely; GraphQL diff will remove roles/rules
    if (props.mode === 'modify') {
      userCreationStore.setApplicationStatus(id, 3)
      userCreationStore.deselectClassicApplication(id)
    } else {
      userCreationStore.removeApplicationSummaryObject(id)
    }
  }
}

const goBack = () => {
  // we need several different conditions here - any applications have current step?
  if (
    userCreationStore.doAnyApplicationsHaveActiveCurrentStep &&
    step.value === ProfileStepperStep.REVIEW
  ) {
    // if we have a current application go back to the last step in the current application
    const currentApp = userCreationStore.currentApplication
    if (currentApp) {
      const currentStepIndex =
        userCreationStore.getApplicationCurrentStep(currentApp) ?? 0
      if (currentStepIndex > 0) {
        userCreationStore.setApplicationCurrentStep(currentApp, currentStepIndex - 1)
        return
      } else {
        // if there was a previous application that we can go back to put us there on step 0 for that application
        const currentIndex = applicationsSelected.value.indexOf(currentApp)
        if (currentIndex > 0) {
          const previousApp = applicationsSelected.value[currentIndex - 1]
          userCreationStore.currentApplication = previousApp
          userCreationStore.setApplicationCurrentStep(previousApp, 0)
          return
        } else {
          // if we're at step 0 of the current application, go back to applications selection
          step.value = ProfileStepperStep.APPLICATIONS
          return
        }
      }
    }
  } else {
    if (
      (props.mode === 'create' && step.value > ProfileStepperStep.START) ||
      (props.mode === 'modify' && step.value > ProfileStepperStep.APPLICATIONS)
    ) {
      step.value -= 1
      return
    }
  }
}

const handleNext = async () => {
  if (step.value === ProfileStepperStep.START) {
    // Confirm user creation before proceeding
    const alert = await alertController.create({
      header: t('confirmUserName', {
        username: userCreationStore.getInProgressUserProfile.username,
      }),
      message: t('setUserApplicationsAndRoles'),
      backdropDismiss: false,
      buttons: [
        {
          text: t('cancel'),
          role: 'cancel',
        },
        {
          text: t('next'),
          handler: () => {
            userCreationStore.setActiveUser(userCreationStore.getInProgressUserProfile)
            step.value = ProfileStepperStep.APPLICATIONS
          },
        },
      ],
    })
    await alert.present()
  } else if (step.value === ProfileStepperStep.APPLICATIONS) {
    step.value = ProfileStepperStep.REVIEW
  } else if (step.value === ProfileStepperStep.REVIEW) {
    if (applicationsInProgress.value) {
      handleApplicationNext()
      return
    }
    await saveData()
  }
}

const applicationDetailContainerRef = ref(null)

const isApplicationNextDisabled = computed(() => {
  const currentApp = userCreationStore.currentApplication
  if (!currentApp) return true

  const progress = userCreationStore.getApplicationProgress(currentApp)
  const currentStepIndex = userCreationStore.getApplicationCurrentStep(currentApp) ?? 0
  const currentStepName = progress[currentStepIndex]?.name

  // If we're on the roles step, check if all organizations/groups have roles
  if (currentStepName === 'roles') {
    const currentAppData = userCreationStore.getInProgressApplicationById(currentApp)
    const hasRoles = currentAppData?.roles?.length > 0
    const isEvolution = applicationsStore.getIsApplicationEvolution(currentApp)
    const allHaveRoles = userCreationStore.allOrganizationsHaveRolesSelected(
      currentApp,
      isEvolution,
      props.mode
    )
    return !hasRoles || !allHaveRoles
  }
  if (currentStepName === 'organizations') {
    const currentAppData = userCreationStore.getInProgressApplicationById(currentApp)
    const hasOrgs = currentAppData?.organizations?.length > 0
    const hasGroups = currentAppData?.groups?.length > 0

    return !hasOrgs && !hasGroups
  }

  return false
})

const handleApplicationNext = () => {
  const currentApp = userCreationStore.currentApplication
  if (!currentApp) return

  const progress = userCreationStore.getApplicationProgress(currentApp)
  const currentStepIndex = userCreationStore.getApplicationCurrentStep(currentApp) ?? 0
  const currentStepName = progress[currentStepIndex]?.name

  // If we're on the summary step and there are other applications
  if (currentStepName === 'summary') {
    const appIds =
      Array.isArray(applicationsSelected.value) && applicationsSelected.value.length > 0
        ? applicationsSelected.value
        : (userCreationStore.getInProgressUserApplications || []).map((a: any) => a.id)

    const currentIndex = appIds.indexOf(currentApp)
    if (currentIndex !== -1 && currentIndex < appIds.length - 1) {
      const nextApp = appIds[currentIndex + 1]
      if (nextApp) {
        // Mark current application as complete
        userCreationStore.setApplicationComplete(currentApp)

        // Set next application as active and reset its current step to 0
        userCreationStore.currentApplication = nextApp
        userCreationStore.setApplicationCurrentStep(nextApp, 0)
        return
      }
    }
  }

  // Default behavior - call nextStep on ApplicationDetails component
  const applicationDetailsComponent =
    applicationDetailContainerRef.value?.$refs?.value?.[
      `applicationDetails_${currentApp}`
    ]

  if (
    applicationDetailsComponent &&
    typeof applicationDetailsComponent.nextStep === 'function'
  ) {
    applicationDetailsComponent.nextStep()
  } else {
    // Fallback: manually trigger next step logic
    if (currentStepIndex !== -1 && currentStepIndex < progress.length - 1) {
      const updatedProgress = progress.map((step, index) => {
        if (index === currentStepIndex) {
          return { ...step, complete: true }
        }
        return step
      })
      userCreationStore.setApplicationProgress(currentApp, updatedProgress)
      userCreationStore.setApplicationCurrentStep(currentApp, currentStepIndex + 1)
    }
  }
}

const saveData = async () => {
  const applicationSummaryData = userCreationStore.getInProgressUserApplications
  let modernApps = []
  let classicApps = []
  applicationSummaryData.forEach((app) => {
    if (applicationsStore.applicationIsClassic(app.id)) {
      classicApps.push({
        ...app,
        clientId: applicationsStore.getApplicationClientIdById(app.id),
      })
    } else {
      modernApps.push(app)
    }
  })

  // if mode == modify do something different
  if (props.mode === 'modify') {
    appStore.setSaving(true)
    try {
      const response = await userCreationStore.updateUserWithUserContext(
        authStore.getUserContextRoles,
        userCreationStore.getActiveUser.id,
        authStore.getTenantId,
        modernApps,
        classicApps
      )

      if (response.errors) {
        const errorAlert = await alertController.create({
          header: t('error'),
          message: t('failedUserUpdate', {
            username: userCreationStore.activeUser.username,
          }),
          backdropDismiss: false,
          buttons: [{ text: t('ok'), handler: () => modalController.dismiss() }],
        })
        await errorAlert.present()
        return
      }

      const asureIdUser =
        response?.data?.updateUserWithRolesAndRules ??
        response?.data?.updateUserWithUserContext

      const postResults = await userCreationStore.saveLegacyUserInformation(
        classicApps,
        asureIdUser,
        authStore.getTenantId,
        props.mode
      )

      const failedApps = postResults
        .filter(
          (r): r is PromiseFulfilledResult<{ success: boolean; applicationId: any }> =>
            r.status === 'fulfilled' && !r.value.success
        )
        .map((r) => r.value.applicationId)

      if (failedApps.length === 0) {
        const successAlert = await alertController.create({
          header: t('success'),
          message: t('successfulUserUpdate', {
            username: userCreationStore.activeUser.username,
          }),
          backdropDismiss: false,
          buttons: [
            {
              text: t('ok'),
              handler: () => {
                userCreationStore.resetForm(true)
                // close modal
                modalController.dismiss()
              },
            },
          ],
        })
        await successAlert.present()
      } else {
        const failedAppNames = failedApps.map((appId) =>
          applicationsStore.getApplicationNameByClientId(appId)
        )
        const failureAlert = await alertController.create({
          header: t('partialSuccess'),
          message: t('failureMessage', {
            username: userCreationStore.activeUser.username,
            applications: failedAppNames.join(', '),
          }),
          backdropDismiss: false,
          buttons: [
            {
              text: t('ok'),
              handler: () => {
                userCreationStore.resetForm(true)
                modalController.dismiss()
              },
            },
          ],
        })
        await failureAlert.present()
      }
    } finally {
      appStore.setSaving(false)
    }
  } else {
    appStore.setSaving(true)
    await userCreationStore
      .saveAsureIDUserInformation(
        modernApps,
        classicApps,
        authStore.getTenantId,
        authStore.getUserContextRoles
      )
      .then(async (createdUser) => {
        if (createdUser.errors) {
          const errorAlert = await alertController.create({
            header: t('errorCreatingUser'),
            message: t('errorCreatingUserMessage', {
              username: userCreationStore.getInProgressUserProfile.username,
            }),
            backdropDismiss: false,
            buttons: [t('ok')],
          })
          await errorAlert.present()
          modalController.dismiss()
          console.error('Error creating user:', createdUser.errors)
          return
        }
        // Post all classic applications in parallel
        const postResults = await userCreationStore.saveLegacyUserInformation(
          classicApps,
          createdUser.data.createUserWithRolesAndRules,
          authStore.getTenantId,
          'create'
        )
        // Check results
        const failedApps = postResults
          .filter(
            (
              result
            ): result is PromiseFulfilledResult<{
              success: boolean
              applicationId: any
            }> => result.status === 'fulfilled' && !result.value.success
          )
          .map((result) => result.value.applicationId)
        // failed apps get each app name by clientId
        const failedAppNames = failedApps.map((appId) =>
          applicationsStore.getApplicationNameByClientId(appId)
        )
        // --- END rollback logic ---

        if (failedApps.length === 0) {
          const successAlert = await alertController.create({
            header: t('success'),
            message: t('successfulUserCreation', {
              username: userCreationStore.getInProgressUserProfile.username,
            }),
            backdropDismiss: false,
            buttons: [
              {
                text: t('ok'),
                handler: () => {
                  userCreationStore.resetForm(true)
                  // close modal
                  modalController.dismiss()
                },
              },
            ],
          })
          await successAlert.present()
        } else {
          const userId = createdUser.data.createUserWithRolesAndRules.id
          const tenantId = authStore.getTenantId
          const userContextRoleIds = authStore.getUserContextRoles
          for (const appId of failedApps) {
            await userCreationStore.roleBackFailedLegacyPost(
              userId,
              appId,
              tenantId,
              userContextRoleIds
            )
          }
          const failureAlert = await alertController.create({
            header: t('partialSuccess'),
            message: t('failureMessage', {
              username: userCreationStore.getInProgressUserProfile.username,
              applications: failedAppNames.join(', '),
            }),
            backdropDismiss: false,
            buttons: [
              {
                text: t('ok'),
                handler: () => {
                  // Handle OK button click
                  userCreationStore.resetForm(true)
                  rolesStore.clearRoles() // Clear roles to avoid stale data
                  // close modal
                  modalController.dismiss()
                },
              },
            ],
          })
          await failureAlert.present()
        }
      })
      .finally(() => {
        appStore.setSaving(false)
      })
  }
}

onMounted(() => {
  // Reset the profile completion state
  profileSectionComplete.value = {
    profile: false,
    password: false,
  }

  if (props.appsSelected && props.appsSelected.length > 0 && props.mode === 'modify') {
    applicationsSelected.value = [...props.appsSelected]
  }
})
</script>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  ion-button {
    margin: 0;
  }
}

.modal-buttons-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.footer-buttons-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

/* Responsive media queries */
@media (max-width: 768px) {
  .footer-buttons {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }

  .modal-buttons-left,
  .footer-buttons-right {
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
