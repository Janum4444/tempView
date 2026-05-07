<template>
  <BaseModal
    :title="getStepTitle()"
    :confirm-close="false"
    @close="closeModal"
    class="manage-roles-modal"
  >
    <template #content>
      <div class="modal-content-wrapper">
        <ion-segment
          :scrollable="true"
          :value="selectedAppId"
        >
          <ion-segment-button
            :value="selectedAppId"
            layout="icon-end"
          >
            <ion-label>
              {{ applicationsStore.getApplicationNameById(selectedAppId) }}
            </ion-label>
            <ion-icon
              v-if="allHaveRoles"
              :icon="checkmarkCircleOutline"
              color="primary"
            />
          </ion-segment-button>
        </ion-segment>

        <ion-row class="main-row">
          <ion-col size="12" size-lg="2.5" class="sidebar-col">
            <ion-card class="steps-card">
              <ion-card-content>
                <ApplicationSideBar
                  :activeStep="(step - 1).toString()"
                  :applicationSteps="modalSteps"
                  @navigateToStep="navigateToStepName"
                  mode="modify"
                />
              </ion-card-content>
            </ion-card>
          </ion-col>

          <ion-col size="12" size-lg="5.5" class="content-col">
            <div class="modal-content no-padding">
              <OrganizationGroupSelector
                v-if="step === 1"
                :applicationId="selectedAppId"
                :selectedOrganizations="selectedOrganizations"
                :selectedGroups="selectedGroups"
                @organizationSelect="addOrganization"
                @organizationUnselect="removeOrganization"
                @groupSelect="addGroup"
                @groupUnselect="removeGroup"
                :classificationFilter="classificationFilter"
              />

              <RolesContainer
                v-if="step === 2"
                :application="selectedAppId"
                @roleChange="handleRoleChange"
              />
            </div>
          </ion-col>
        </ion-row>
      </div>
    </template>

    <template #footer>
      <div class="footer-buttons">
        <TextButton :text="t('cancel') || 'Cancel'" @click="closeModal" />
        <div class="footer-buttons-right">
          <ion-button
            v-if="step > 1"
            fill="outline"
            @click="goBack"
          >
            {{ t('back') || 'Back' }}
          </ion-button>

          <ion-button
            v-if="step < 2"
            color="primary"
            @click="goNext"
            :disabled="isNextDisabled"
          >
            {{ t('next') || 'Next' }}
          </ion-button>

          <ion-button
            v-if="step === 2"
            color="primary"
            @click="assignRole"
            :disabled="loadingAssign || !allHaveRoles"
          >
            {{ loadingAssign ? (t('saving') || 'Saving...') : (t('assignRole') || 'Assign Role') }}
          </ion-button>
        </div>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { IonButton, IonRow, IonCol, IonCard, IonCardContent, modalController, alertController, IonSegment, IonSegmentButton, IonLabel, IonIcon } from '@ionic/vue'
import { checkmarkCircleOutline } from 'ionicons/icons'
import BaseModal from '../BaseModal.vue'
import TextButton from '@/components/buttons/user/TextButton.vue'
import OrganizationGroupSelector from '@/components/shared/OrganizationGroupSelector.vue'
import ApplicationSideBar from '@/components/shared/ApplicationSideBar.vue'
import RolesContainer from './RolesContainer.vue'
import { useApplicationStore } from '@/store/applications'
import { useOrganizationsStore } from '@/store/organizations'
import { useRolesStore } from '@/store/roles'
import { useAuthStore } from '@/store/auth'
import { useUserCreationStore } from '@/store/userCreation'
import { useUsersStore } from '@/store/users'
import { useGroupsStore } from '@/store/groups'
import { useTenantsStore } from '@/store/tenants'
import { getApplicationConfig } from '@/common/Applications'
import i18n from '@/locale/i18n'

const props = defineProps<{
  initialApplicationId: string
}>()

const t = i18n.global.t
const applicationsStore = useApplicationStore()
const organizationsStore = useOrganizationsStore()
const rolesStore = useRolesStore()
const authStore = useAuthStore()
const userCreationStore = useUserCreationStore()
const usersStore = useUsersStore()
const groupsStore = useGroupsStore()
const tenantsStore = useTenantsStore()

const step = ref(1)
const selectedAppId = ref(props.initialApplicationId)
const loadingAssign = ref(false)
const classificationFilter = ref<string[] | null>(null)

const currentApp = computed(() =>
  userCreationStore.getInProgressApplicationById(selectedAppId.value)
)

const selectedOrganizations = computed(() => currentApp.value?.organizations || [])
const selectedGroups = computed(() => currentApp.value?.groups || [])

const modalSteps = computed(() => [
  { 
    id: '0', 
    name: 'organizations', 
    complete: selectedOrganizations.value.length > 0 || selectedGroups.value.length > 0 
  },
  { 
    id: '1', 
    name: 'roles', 
    complete: allHaveRoles.value 
  }
])

const isNextDisabled = computed(() => {
  if (step.value === 1) return selectedOrganizations.value.length === 0 && selectedGroups.value.length === 0
  return false
})

const allHaveRoles = computed(() => {
  if (!selectedAppId.value) return false
  const isEvolution = applicationsStore.getIsApplicationEvolution(selectedAppId.value)
  return userCreationStore.allOrganizationsHaveRolesSelected(
    selectedAppId.value,
    isEvolution,
    'modify'
  )
})

onMounted(async () => {
  if (!applicationsStore.applicationsForUserCreation?.length) {
    await applicationsStore.fetchApplicationsForUserCreation(authStore.getUserContextRoles)
  }

  if (selectedAppId.value) {
    userCreationStore.currentApplication = selectedAppId.value
    await initializeAppStep()
  }
})

const initializeAppStep = async () => {
  const applicationClientId = applicationsStore.getApplicationById(selectedAppId.value)?.clientId
  const config = getApplicationConfig(applicationClientId)
  
  if (!tenantsStore.currentTenant) {
    await tenantsStore.getTenantByTenantId(authStore.getTenantId)
  }

  if (config && config.classificationFilter) {
    classificationFilter.value = tenantsStore.hasVirtualTenants
      ? config.classificationFilter.filter((item) => item !== 'tenant')
      : config.classificationFilter.filter((item) => item !== 'virtualTenant')
  }
}

const getStepTitle = () => {
  if (step.value === 1) return t('selectOrganizations') || 'Select Organizations'
  if (step.value === 2) return t('selectRoles') || 'Select Roles'
  return t('manageRoles') || 'Manage Roles'
}

const goNext = () => {
  if (step.value < 2) step.value++
}

const goBack = () => {
  if (step.value > 1) step.value--
}

const navigateToStepName = (stepName: string) => {
  if (stepName === 'organizations') step.value = 1
  else if (stepName === 'roles') step.value = 2
}

const addOrganization = async (organizationId: string) => {
  const organization = await organizationsStore.getAppOrganizationById(selectedAppId.value, organizationId)
  if (!organization?.parents) {
    const parents = await organizationsStore.getOrganizationParentTree(authStore.getUserContextRoles, organizationId)
    organization.parents = parents
    organizationsStore.updateOrganization(organization)
  }
  userCreationStore.addAssignment('organizations', selectedAppId.value, organization)
  userCreationStore.setApplicationStatus(selectedAppId.value, 1)
}

const removeOrganization = (organizationId: string) => {
  userCreationStore.removeAssignment('organizations', selectedAppId.value, organizationId)
  rolesStore.removeRolesByAppAndOrg(selectedAppId.value, organizationId)
}

const addGroup = async (groupId: string) => {
  const group = await groupsStore.getGroupById(groupId)
  userCreationStore.addAssignment('groups', selectedAppId.value, group)
  userCreationStore.setApplicationStatus(selectedAppId.value, 1)
}

const removeGroup = (groupId: string) => {
  userCreationStore.removeAssignment('groups', selectedAppId.value, groupId)
}

const handleRoleChange = (value: { selected: boolean; role: any }) => {
  if (value.selected) {
    userCreationStore.addAssignment('roles', selectedAppId.value, value.role)
  } else {
    userCreationStore.removeAssignment('roles', selectedAppId.value, value.role.id, value.role.organization?.id)
  }
  rolesStore.setRoleSelected(value.role, value.selected)
}

const closeModal = () => {
  userCreationStore.resetForm(true)
  rolesStore.clearRoles()
  modalController.dismiss()
}

const assignRole = async () => {
  loadingAssign.value = true
  try {
    const inProgressApps = userCreationStore.getInProgressUserApplications
    const modernApps: any[] = []
    const classicApps: any[] = []
    
    inProgressApps.forEach((app) => {
      if (applicationsStore.applicationIsClassic(app.id)) {
        classicApps.push({
          ...app,
          clientId: applicationsStore.getApplicationClientIdById(app.id),
        })
      } else {
        modernApps.push(app)
      }
    })

    const userId = usersStore.getCurrentUser.id
    const tenantId = authStore.getTenantId
    const userContextRoleIds = usersStore.currentUserContext || []

    const response = await userCreationStore.updateUserWithUserContext(
      userContextRoleIds,
      userId,
      tenantId,
      modernApps,
      classicApps
    )

    if (response?.errors) {
      const errorAlert = await alertController.create({
        header: t('error') || 'Error',
        message: t('failedUserUpdate', { username: usersStore.getCurrentUser?.username }) || 'Failed to update user',
        backdropDismiss: false,
        buttons: [{ text: t('ok') || 'OK', handler: () => closeModal() }]
      })
      await errorAlert.present()
      return
    }

    const asureIdUser = response?.data?.updateUserWithRolesAndRules ?? response?.data?.updateUserWithUserContext

    if (classicApps.length > 0) {
      const postResults = await userCreationStore.saveLegacyUserInformation(
        classicApps,
        asureIdUser,
        tenantId,
        'modify'
      )

      const failedApps = postResults
        .filter((r: any) => r.status === 'fulfilled' && !r.value.success)
        .map((r: any) => r.value.applicationId)

      if (failedApps.length > 0) {
        const failedAppNames = failedApps.map((appId) => applicationsStore.getApplicationNameByClientId(appId))
        const failureAlert = await alertController.create({
          header: t('partialSuccess') || 'Partial Success',
          message: t('failureMessage', { username: usersStore.getCurrentUser?.username, applications: failedAppNames.join(', ') }) || 'Failed to update some legacy apps',
          backdropDismiss: false,
          buttons: [{ text: t('ok') || 'OK', handler: () => closeModal() }]
        })
        await failureAlert.present()
        return
      }
    }

    const successAlert = await alertController.create({
      header: t('success') || 'Success',
      message: t('userUpdateSuccess', { username: usersStore.getCurrentUser?.username }) || 'User updated successfully',
      backdropDismiss: false,
      buttons: [{ text: t('ok') || 'OK', handler: () => closeModal() }]
    })
    await successAlert.present()
    
  } catch (error) {
    console.error('Failed to assign role', error)
    const alert = await alertController.create({
      header: t('error') || 'Error',
      message: t('failedUserUpdate', { username: usersStore.getCurrentUser?.username }) || 'Failed to update user',
      backdropDismiss: false,
      buttons: [{ text: t('ok') || 'OK', handler: () => closeModal() }]
    })
    await alert.present()
  } finally {
    loadingAssign.value = false
  }
}
</script>

<style scoped lang="scss">
.modal-content-wrapper {
  padding: 0;
  background: #ffffff;
}

.main-row {
  margin: 0;
  display: flex;
  flex-wrap: nowrap;
}

.sidebar-col {
  padding: 0 !important;
  border-right: 1px solid #dddddd;
  background: #fcfcfc;
  min-height: 500px;
}

.content-col {
  padding: 0 !important;
}

.modal-content {
  padding: 1.5rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.modal-content.no-padding {
  padding: 0;
}

.steps-card {
  margin: 0;
  height: 100%;
  box-shadow: none;
  border: none;
  border-radius: 0;
  background: transparent;
  
  ion-card-content {
    padding: 1.5rem 1rem;
  }
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 0.5rem 1rem;
}

.footer-buttons-right {
  display: flex;
  gap: 0.5rem;
}

:deep(ion-segment) {
  gap: 0.2rem;
  padding-top: 6px;
  padding-left: 2px;
  padding-right: 2px;
  margin-bottom: 1rem;
}

:deep(ion-segment-button) {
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

:deep(ion-segment-button::part(native)) {
  box-shadow: none;
  height: 46px;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(ion-segment-button.segment-button-checked::part(native)) {
  box-shadow: 0 -4px 4px rgba(0, 0, 0, 0.2);
}

:deep(ion-segment-button.segment-button-checked:first-of-type::part(native)) {
  border-radius: 0.25rem 0.25rem 0 0 !important;
}

:deep(ion-segment-button.segment-button-checked ion-label) {
  color: #006c93;
  font-weight: 500;
}

:deep(ion-segment-button ion-label) {
  margin: 0;
  flex: 1;
  text-align: left;
  font-size: 1.25rem;
  text-transform: uppercase !important;
}

:deep(ion-segment-button ion-icon) {
  margin: 0;
  margin-left: auto;
}

:deep(ion-segment-button:first-of-type) {
  border-radius: 0.25rem 0.25rem 0 0;
}

:deep(ion-segment-button::part(indicator)) {
  opacity: 1;
}

:deep(ion-segment-button:not(.segment-button-checked)::part(indicator)) {
  opacity: 1;
}

:deep(.manage-roles-modal) {
  --width: 90%;
  --max-width: 1200px;
}

:deep(ion-card) {
  overflow: visible !important;
  min-height: fit-content !important;
  height: auto !important;
}
</style>
