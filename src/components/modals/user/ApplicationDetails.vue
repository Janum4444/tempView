<template>
  <ion-row>
    <ion-col size="8" size-lg="2.5">
      <ion-card class="application-steps-card">
        <ion-card-content>
          <ApplicationSideBar
            :activeStep="
              userCreationStore
                .getApplicationCurrentStep(props.application)
                ?.toString() || '0'
            "
            :applicationSteps="
              userCreationStore
                .getApplicationProgress(props.application)
                .map((step) => ({ ...step, id: String(step.id) }))
            "
            @navigateToStep="(step) => navigateToStep(step)"
            :mode="props.mode"
          />
        </ion-card-content>
      </ion-card>
    </ion-col>
    <ion-col size="8" size-lg="5.5">
      <OrganizationGroupSelector
        v-if="
          userCreationStore.getApplicationCurrentStep(props.application) === 0 ||
          userCreationStore.getApplicationCurrentStep(props.application) === undefined
        "
        @organization-select="(value) => addOrganization(value)"
        @organization-unselect="(value) => removeOrganization(value)"
        @group-select="(value) => addGroup(value)"
        @group-unselect="(value) => removeGroup(value)"
        :selected-organizations="preSelectedOrganizations"
        :selected-groups="preSelectedGroups"
        :applicationId="props.application"
        :key="props.application"
        :classificationFilter="classificationFilter"
      />
      <Exclusions
        v-if="isStepReady('exclusionListItem')"
        :initial-orgs="currentApp?.organizations ?? []"
        :initial-exclusions="currentApp?.exclusions ?? []"
        :applicationId="props.application"
        @exclusionsUpdated="(value) => updateExclusions(value)"
        :key="props.application === props.activeSegment ? 1 : 0"
        :exclusionLevel="applicationConfig?.exclusionLevel"
      />
      <AdditionalInformation
        v-if="
          applicationsStore.applicationIsClassic(props.application) &&
          isStepReady('additionalInfo')
        "
        :application="props.application"
        :existingData="userCreationStore.getApplicationMetaDataById(props.application)"
        @updateAdditionalInfo="(value) => updateAdditionalInfo(value)"
        :key="props.application === props.activeSegment ? 1 : 0"
      />
      <RolesContainer
        v-if="isStepReady('roles')"
        :application="props.application"
        :key="props.application === props.activeSegment ? 1 : 0"
        @roleChange="(value) => handleRoleChange(value)"
      />
      <ApplicationSummary
        v-if="isStepReady('summary')"
        :application="props.application"
        :key="props.application === props.activeSegment ? 1 : 0"
      />
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonCard, IonCardContent, IonButton } from '@ionic/vue'
import { useApplicationStore } from '@/store/applications'
import { useUserCreationStore } from '@/store/userCreation'
import { computed, onMounted, ref, watch } from 'vue'
import OrganizationGroupSelector from '@/components/shared/OrganizationGroupSelector.vue'
import Exclusions from '@/components/exclusions/Exclusions.vue'
import { ApplicationStep } from '@/common/types'
import ApplicationSummary from '@/components/summary/ApplicationSummary.vue'
import ApplicationSideBar from '@/components/shared/ApplicationSideBar.vue'
import AdditionalInformation from './AdditionalInformation.vue'
import { useOrganizationsStore } from '@/store/organizations'
import { useRolesStore } from '@/store/roles'
import RolesContainer from './RolesContainer.vue'
import { useAuthStore } from '@/store/auth'
import { useGroupsStore } from '@/store/groups'
import { getApplicationConfig } from '@/common/Applications'
import { useTenantsStore } from '@/store/tenants'
import { alertController } from '@ionic/vue'

const applicationsStore = useApplicationStore()
const organizationsStore = useOrganizationsStore()
const tenantsStore = useTenantsStore()
const rolesStore = useRolesStore()
const userCreationStore = useUserCreationStore()
const groupsStore = useGroupsStore()
const preSelectedGroups = ref([])
const preSelectedOrganizations = ref([])
const props = defineProps({
  application: {
    type: String,
    required: true,
  },
  activeSegment: {
    type: String,
    required: true,
  },
  applicationsSelected: {
    type: Array as () => Array<string>,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'create',
  },
})
const emit = defineEmits(['completedApplication'])
// create a ref for application details where application.id is the key and the value is an object with the following properties: groups (an array of objects with group id as the key and roles array as value), organizations (an array of objects with organization id as the key and value is an array of roles), exclusions, additionalInfo
const currentApp = computed(() =>
  userCreationStore.getInProgressApplicationById(props.application)
)

const app = ref(null)
const applicationSteps = ref([])
const nextIsDisabled = ref(true)
const currentApplication = userCreationStore.getInProgressApplicationById(
  props.application
)
// organizations and groups
const addOrganization = async (organizationId) => {
  const organization = await organizationsStore.getAppOrganizationById(
    props.application,
    organizationId
  )

  // if organization is a tenant or a virtualTenant or region set it's parent to itself
  if (!organization?.parents) {
    const parents = await organizationsStore.getOrganizationParentTree(
      useAuthStore().getUserContextRoles,
      organizationId
    )
    organization.parents = parents
    // add parents to organization in org store
    organizationsStore.updateOrganization(organization)
  }

  // Check if organization already exists in the array
  if (!currentApp.value?.organizations?.some?.((org) => org.id === organizationId)) {
    userCreationStore.addAssignment('organizations', props.application, organization)
  }
  // if mode is 'modify' and application is already complete, mark as in-progress since user is making changes
  if (props.mode === 'modify') {
    userCreationStore.setApplicationStatus(props.application, 1) // selected / in-progress
  }
  updateNextButtonState()
}

const removeOrganization = (organizationId) => {
  userCreationStore.removeAssignment('organizations', props.application, organizationId)
  rolesStore.removeRolesByAppAndOrg(props.application, organizationId)
  updateNextButtonState()
}

const addGroup = async (groupId) => {
  const group = await groupsStore.getGroupById(groupId)

  userCreationStore.addAssignment('groups', props.application, {
    ...group,
  })
   // if mode is 'modify' and application is already complete, mark as in-progress since user is making changes
  if (props.mode === 'modify') {
    userCreationStore.setApplicationStatus(props.application, 1) // selected / in-progress
  }
  updateNextButtonState()
}

const removeGroup = async (groupId) => {
  const multiGroupRole = userCreationStore.multiGroupRole(groupId)
  if (multiGroupRole) {
    // throw an alert modal that removing this group will remove all roles assigned to it and groups associated with it and ask user to confirm
    const alert = await alertController.create({
      header: 'Confirm Group Removal',
      message:
        'Removing this group will also remove all roles assigned to it and any associated groups. Are you sure you want to proceed?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary',
        },
        {
          text: 'Confirm',
          role: 'confirm',
          handler: () => {
            userCreationStore.removeAssignment('groups', props.application, groupId)
            updateNextButtonState()
          },
        },
      ],
    })
    await alert.present()
  } else {
    userCreationStore.removeAssignment('groups', props.application, groupId)
    updateNextButtonState()
  }
}

const updateExclusions = async (exclusions) => {
  // for each exclusion in exclusions get the parent orgtree and add to exclusions with org.id and then parents:
  userCreationStore.updateItem('exclusions', props.application, exclusions)
}
const updateAdditionalInfo = (info) => {
  userCreationStore.updateItem('metadata', props.application, info)
}

const handleRoleChange = (value: { selected: boolean; role: any }) => {
  const isComposite = value.role?.organization?.id?.includes?.(':')
  const isVT = ['virtualTenant', 'region'].includes(
    value.role?.organization?.classification
  )

  if (value.selected === true) {
    // add
    userCreationStore.addAssignment('roles', props.application, value.role)
  } else {
    // remove
    if (isComposite || isVT) {
      // remove all matching roles under that VT/Region
      userCreationStore.removeRolesByVirtualTenant(
        props.application,
        value.role.id,
        value.role.organization.id
      )
    } else {
      userCreationStore.removeAssignment(
        'roles',
        props.application,
        value.role.id,
        value.role.organization?.id
      )
    }
    updateNextButtonState()
  }

  // reflect selection in role store (UI toggle)
  rolesStore.setRoleSelected(value.role, value.selected)
}

const updateNextButtonState = () => {
  const currentStep = userCreationStore.getApplicationCurrentStep(props.application) ?? 0
  const currentApp = userCreationStore.getInProgressApplicationById(props.application)
  const progress = userCreationStore.getApplicationProgress(props.application)
  const currentStepName = progress[currentStep]?.name

  switch (currentStepName) {
    case 'organizations':
      // Must have at least one organization or group
      nextIsDisabled.value = !(
        currentApp?.organizations?.length > 0 || currentApp?.groups?.length > 0
      )
      break

    case 'roles':
      // Must have roles and all organizations must have roles assigned
      const hasRoles = currentApp?.roles?.length > 0
      const allHaveRoles = allOrganizationsHaveRoles()
      nextIsDisabled.value = !hasRoles || !allHaveRoles
      break

    case 'exclusionListItem':
    case 'additionalInfo':
    case 'summary':
      // These steps typically allow proceeding
      nextIsDisabled.value = false
      break
  }
}

const navigateToStep = async (stepName) => {
  const stepIndex = applicationSteps.value.findIndex((step) => step.name === stepName)
  userCreationStore.setApplicationCurrentStep(props.application, stepIndex)
  updateNextButtonState()
}
const isStepReady = (stepName) => {
  const progress = userCreationStore.getApplicationProgress(props.application)
  const stepIndex = progress.findIndex((step) => step.name === stepName)
  if (stepIndex === -1) return false
  // Check if the previous step is complete
  if (stepIndex === 0) return true // First step is always ready
  return userCreationStore.getApplicationCurrentStep(props.application) === stepIndex
}
const allOrganizationsHaveRoles = () => {
  const isEvolution = applicationsStore.getIsApplicationEvolution(props.application)
  const allHaveRoles = userCreationStore.allOrganizationsHaveRolesSelected(
    props.application,
    isEvolution,
    props.mode
  )
  userCreationStore.setApplicationStatus(props.application, allHaveRoles ? 2 : 1)
  return allHaveRoles
}

const updateApplicationSteps = async () => {
  const isClassic = applicationsStore.applicationIsClassic(props.application)
  const applicationClientId = applicationsStore.getApplicationById(
    props.application
  )?.clientId
  const config = getApplicationConfig(applicationClientId)
  const currentApp = userCreationStore.getInProgressApplicationById(props.application)
  const currentProgress = userCreationStore.getApplicationProgress(props.application)

  // Check if user has selected only groups (no organizations) AND organizations step is complete
  const hasOnlyGroups =
    currentApp?.groups?.length > 0 &&
    (!currentApp?.organizations || currentApp?.organizations?.length === 0)
  const organizationsStepComplete =
    currentProgress.length > 0 && currentProgress[0]?.complete

  let steps = []

  if (isClassic) {
    steps = [
      { id: 0, complete: false, name: 'organizations' },
      { id: 1, complete: false, name: 'exclusionListItem' },
      { id: 2, complete: false, name: 'additionalInfo' },
      { id: 3, complete: false, name: 'roles' },
      { id: 4, complete: false, name: 'summary' },
    ]
  } else {
    steps = [
      { id: 0, complete: false, name: 'organizations' },
      { id: 1, complete: false, name: 'exclusionListItem' },
      { id: 2, complete: false, name: 'roles' },
      { id: 3, complete: false, name: 'summary' },
    ]
  }

  // Remove exclusions step if config doesn't allow exclusions OR if user has only groups AND organizations step is complete
  if (
    (config && !config.allowExclusions) ||
    (hasOnlyGroups && organizationsStepComplete)
  ) {
    steps = steps.filter((step) => step.name !== 'exclusionListItem')
  }

  // Reorder step IDs after filtering
  steps = steps.map((step, index) => ({ ...step, id: index }))
 
  // Preserve completion status of existing steps
  const existingProgress = userCreationStore.getApplicationProgress(props.application)
  if (existingProgress.length > 0) {
    steps = steps.map((step, index) => ({
      ...step,
      complete: existingProgress[index]?.complete || false,
    }))
  }

  applicationSteps.value = steps
  userCreationStore.setApplicationProgress(props.application, steps)
}

watch(
  () => userCreationStore.inProgressUser.applications,
  (newVal) => {
    const newValueApplication = newVal.find((app) => app.id === props.application)
    // Update preSelectedGroups and preSelectedOrganizations when the application changes
    preSelectedGroups.value = newValueApplication?.groups || []
    preSelectedOrganizations.value = newValueApplication?.organizations || []

    // Update next button state whenever application data changes
    updateNextButtonState()
  },
  { deep: true, immediate: true }
)

watch(
  () => userCreationStore.getApplicationProgress(props.application),
  () => {
    // Update next button state when progress changes
    updateNextButtonState()
  },
  { deep: true, immediate: true }
)
watch(
  () => tenantsStore.currentTenant,
  () => {
    updateApplicationSteps()
  }
)

const applicationClientId = applicationsStore.getApplicationById(
  props.application
)?.clientId
// Fetch application configuration
const applicationConfig = computed(() => getApplicationConfig(applicationClientId))
// Load current tenant into tenantsStore

const classificationFilter = ref(null)

onMounted(async () => {
  const appData = applicationsStore.getApplicationById(props.application)
  const isClassic = applicationsStore.applicationIsClassic(props.application)
  const applicationClientId = applicationsStore.getApplicationById(
    props.application
  )?.clientId
  // Fetch application configuration
  const config = getApplicationConfig(applicationClientId)
  if (!tenantsStore.currentTenant) {
    await tenantsStore.getTenantByTenantId(useAuthStore().getTenantId)
  }
  // Update classificationFilter after tenants are loaded
  if (config && config.classificationFilter) {
    if (tenantsStore.hasVirtualTenants) {
      classificationFilter.value = config.classificationFilter.filter(
        (item) => item !== 'tenant'
      )
    } else {
      classificationFilter.value = config.classificationFilter.filter(
        (item) => item !== 'virtualTenant'
      )
    }
  }
  if (appData) {
    app.value = appData

    // Initialize application steps
    await updateApplicationSteps()

    preSelectedGroups.value = currentApplication?.groups || []
    preSelectedOrganizations.value = currentApplication?.organizations || []
  }
})
</script>

<style scoped lang="scss">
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
ion-modal.xxlarge ion-content {
  background: #ffffff;
}
.buttonArea {
  display: flex;
  justify-content: flex-end;
  gap: 4rem;
  margin-top: 2rem;
}
.application-steps-card {
  // added to override global card styles on card.scss i.e min-height: 100%, height: 100%
  overflow: visible;
  min-height: fit-content !important;
  height: auto !important;
}
</style>
