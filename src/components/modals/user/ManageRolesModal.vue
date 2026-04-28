<template>
  <BaseModal
    :title="t('manageRoles') || 'Manage Roles'"
    :confirm-close="false"
    @close="closeModal"
  >
    <template #content>
      <div class="modal-content">
        <!-- Top Selection Row: Application and Organization -->
        <div class="top-selection-row">
          <div class="select-container">
            <label>{{ t('application') || 'Application' }}</label>
            <CustomSelect
              :selectArray="applications"
              keyField="id"
              valueField="id"
              display="displayName"
              :placeholder="t('selectApplication') || 'Select Application'"
              @select-value="onAppChange"
              :full-width="true"
            />
          </div>

          <div class="select-container" v-if="selectedAppId">
            <label>{{ t('organizations') || 'Organizations' }}</label>
            <CustomSelect
              :selectArray="organizations"
              keyField="id"
              valueField="id"
              display="displayName"
              :placeholder="t('selectOrganizations') || 'Select Organization'"
              @select-value="handleOrganizationSelect"
              :disabled="loadingOrgs"
              :searchable="true"
              :clearable="true"
              :full-width="true"
            />
          </div>
        </div>

        <!-- Roles Section -->
        <div class="role-selection-section" v-if="selectedOrgId">
          <div class="role-dropdown-container">
            <label>{{ t('roles') || 'Roles' }}</label>
            <CustomSelect
              :selectArray="roles"
              keyField="id"
              valueField="id"
              display="displayName"
              :placeholder="t('selectRole') || 'Select Roles'"
              @select-value="handleRoleSelect"
              :disabled="loadingRoles"
              :searchable="true"
              :clearable="true"
              :full-width="true"
              :resetValueOnSelect="true"
            />
          </div>
          
          <div class="selected-items-container mt-3">
            <ion-list v-if="selectedRoles.length > 0">
              <ion-item v-for="role in selectedRoles" :key="`${role.id}-${role.organization?.id}`">
                <ion-label>
                  {{ role.displayName || role.name }}
                  <span v-if="role.organization?.displayName || role.organization?.name" class="sub-label">
                    ({{ role.organization?.displayName || role.organization?.name }})
                  </span>
                </ion-label>
                <ion-button slot="end" color="primary" fill="clear" @click="handleRoleUnselect(role)">
                  <ion-icon :icon="trashOutline" slot="icon-only" />
                </ion-button>
              </ion-item>
            </ion-list>
            <div class="centered-text" v-else>
              <ion-text>{{ t('noRoleSelected') || 'No roles selected.' }}</ion-text>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="footer-buttons">
        <TextButton :text="t('cancel') || 'Cancel'" @click="closeModal" />
        <ion-button
          color="primary"
          @click="assignRole"
          :disabled="!selectedAppId || selectedRoles.length === 0 || loadingAssign"
        >
          {{ loadingAssign ? (t('saving') || 'Saving...') : (t('assignRole') || 'Assign Role') }}
        </ion-button>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { IonButton, IonList, IonItem, IonLabel, IonIcon, IonText, modalController, alertController } from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
import BaseModal from '../BaseModal.vue'
import TextButton from '@/components/buttons/user/TextButton.vue'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { useApplicationStore } from '@/store/applications'
import { useOrganizationsStore } from '@/store/organizations'
import { useRolesStore } from '@/store/roles'
import { useAuthStore } from '@/store/auth'
import { useUserCreationStore } from '@/store/userCreation'
import { useUsersStore } from '@/store/users'
import i18n from '@/locale/i18n'

const t = i18n.global.t
const applicationsStore = useApplicationStore()
const organizationsStore = useOrganizationsStore()
const rolesStore = useRolesStore()
const authStore = useAuthStore()
const userCreationStore = useUserCreationStore()
const usersStore = useUsersStore()

const applications = computed(() => {
  const allApps = applicationsStore.getApplicationsForUserCreation || []
  const userAppIds = userCreationStore.getInProgressUserApplications.map((app: any) => app.id)
  return allApps.filter((app: any) => userAppIds.includes(app.id))
})
const organizations = ref<any[]>([])
const roles = ref<any[]>([])

const selectedAppId = ref('')
const selectedOrgId = ref('')

// Multiple selection state
const selectedRoles = ref<any[]>([])

const loadingOrgs = ref(false)
const loadingRoles = ref(false)
const loadingAssign = ref(false)

onMounted(async () => {
  if (!applicationsStore.applicationsForUserCreation?.length) {
    await applicationsStore.fetchApplicationsForUserCreation(authStore.getUserContextRoles)
  }
})

// Handlers for App Selection
const onAppChange = async (value: any) => {
  selectedAppId.value = Object.keys(value).length > 0 ? value.id : ''
  selectedOrgId.value = ''
  selectedRoles.value = []
  organizations.value = []
  roles.value = []
  
  if (selectedAppId.value) {
    // Populate previous selections if any
    const appSummary = userCreationStore.getInProgressApplicationById(selectedAppId.value)
    if (appSummary) {
      if (appSummary.roles) {
        selectedRoles.value = [...appSummary.roles]
      }
    }

    // Fetch Orgs for this App
    loadingOrgs.value = true
    try {
      const orgs = await organizationsStore.fetchOrganizationsByApp(authStore.getUserContextRoles, selectedAppId.value)
      const userApp = userCreationStore.getInProgressApplicationById(selectedAppId.value)
      const userOrgIds = userApp?.organizations?.map((org: any) => org.id) || []
      
      // Format organizations for consistent display
      const mappedOrgs = (orgs || []).filter((org: any) => userOrgIds.includes(org.id)).map((org: any) => ({
        ...org,
        displayName: (org.classification === 'client' || org.classification === 'company'
          ? org.classification.charAt(0).toUpperCase() + org.classification.slice(1) + ' - '
          : '') +
          (org.displayName === org.description || !org.description
            ? org.displayName
            : org.displayName + ': ' + org.description)
      }))

      const userGroups = userApp?.groups?.map((g: any) => ({
        ...g,
        classification: 'group',
        displayName: 'Group - ' + (g.displayName || g.name)
      })) || []

      organizations.value = [...mappedOrgs, ...userGroups]
    } catch (e) {
      console.error(e)
    } finally {
      loadingOrgs.value = false
    }
  }
}

// Handlers for Organizations Selection
const handleOrganizationSelect = async (option: any) => {
  if (!option || !option.id) {
    selectedOrgId.value = ''
    roles.value = []
    return
  }
  selectedOrgId.value = option.id
  await fetchRolesForSelectedOrg(option.id)
}

// Handlers for Roles Selection
const handleRoleSelect = (option: any) => {
  if (!option || !option.id) return
  // Prevent duplicates (roles might be duplicated across orgs, so match by ID AND Org ID)
  if (!selectedRoles.value.some(role => role.id === option.id && role.organization?.id === option.organization?.id)) {
    selectedRoles.value.unshift(option)
  }
}

const handleRoleUnselect = (option: any) => {
  if (!option || !option.id) return
  selectedRoles.value = selectedRoles.value.filter(role => 
    !(role.id === option.id && role.organization?.id === option.organization?.id)
  )
}

// Fetch roles for a selected org
const fetchRolesForSelectedOrg = async (orgId: string) => {
  if (!orgId) {
    roles.value = []
    return
  }
  
  loadingRoles.value = true
  try {
    const fetchedRoles = await rolesStore.fetchRoles(
      authStore.getUserContextRoles, 
      selectedAppId.value, 
      [orgId]
    )
    
    // Flatten nested role structures for the UI
    const processedRoles: any[] = []
    const seenIds = new Set<string>()

    for (const role of (fetchedRoles || [])) {
      if (Array.isArray(role.organizations) && role.organizations.length > 0) {
        role.organizations.forEach((org: any) => {
          if (org.id === orgId && !seenIds.has(`${role.id}-${org.id}`)) {
            processedRoles.push({ ...role, organization: org, displayName: role.displayName })
            seenIds.add(`${role.id}-${org.id}`)
          }
        })
      } else if (Array.isArray(role.tenants) && role.tenants.length > 0) {
        role.tenants.forEach((tenant: any) => {
          if (tenant.id === orgId && !seenIds.has(`${role.id}-${tenant.id}`)) {
            processedRoles.push({ ...role, organization: tenant, displayName: role.displayName })
            seenIds.add(`${role.id}-${tenant.id}`)
          }
        })
      } else if (Array.isArray(role.groups) && role.groups.length > 0) {
        role.groups.forEach((group: any) => {
          if (group.id === orgId && !seenIds.has(`${role.id}-${group.id}`)) {
            // Map group to organization property for UI consistency
            processedRoles.push({ ...role, organization: group, displayName: role.displayName })
            seenIds.add(`${role.id}-${group.id}`)
          }
        })
      } else {
        // Fallback for roles mapped to a single org
        if (role.organization?.id === orgId && !seenIds.has(`${role.id}-${role.organization?.id}`)) {
          processedRoles.push({ ...role })
          seenIds.add(`${role.id}-${role.organization?.id}`)
        }
      }
    }
    
    // Filter out already assigned roles
    roles.value = processedRoles
      .filter(role => !selectedRoles.value.some(r => 
        r.id === role.id && 
        (r.organization?.id === role.organization?.id || 
         (Array.isArray(r.groups) && r.groups.some((g: any) => g.id === role.organization?.id)))
      ))
      .map(role => ({
      ...role,
    }))
  } catch (e) {
    console.error(e)
  } finally {
    loadingRoles.value = false
  }
}

const closeModal = () => {
  modalController.dismiss()
}

const assignRole = async () => {
  loadingAssign.value = true
  try {
    // Initialize application summary tracking
    userCreationStore.createApplicationSummaryObject(selectedAppId.value)
    const currentApp = userCreationStore.getInProgressApplicationById(selectedAppId.value)
    if (currentApp) {
      // Update the application roles
      currentApp.roles = [...selectedRoles.value]
    }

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
    } else {
      const successAlert = await alertController.create({
        header: t('success') || 'Success',
        message: t('userUpdateSuccess', { username: usersStore.getCurrentUser?.username }) || 'User updated successfully',
        backdropDismiss: false,
        buttons: [{ text: t('ok') || 'OK', handler: () => closeModal() }]
      })
      await successAlert.present()
    }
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

<style scoped>
.modal-content {
  padding: 1.5rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-height: 500px;
}

.select-container label, .panel label {
  font-size: 1rem;
  color: var(--ion-color-dark);
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  margin-bottom: 0.5rem;
  display: block;
}

.top-selection-row {
  display: flex;
  flex-direction: row;
  gap: 2rem;
  width: 100%;
}

.top-selection-row .select-container {
  flex: 0 0 calc(50% - 1rem);
  max-width: calc(50% - 1rem);
}

.role-dropdown-container {
  width: calc(50% - 1rem);
}

.role-selection-section {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.mt-3 {
  margin-top: 1rem;
}

/* Style selected items container identically to OrganizationSelection.vue */
.selected-items-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 4px;
  border: 1px solid #006c93;
  background: #fff;
  height: 250px;
  overflow-y: auto;
}

.selected-items-container ion-list {
  width: 100%;
  background: transparent;
  padding: 0;
}

.selected-items-container ion-item {
  --background: transparent;
  --border-width: 0px 0px 1px 0px;
  --border-radius: 0;
  --padding-start: 1rem;
  --padding-end: 1rem;
  --padding-top: 0.25rem;
  --padding-bottom: 0.25rem;
  --min-height: 2.5rem;
  font-size: 0.95rem;
  --border-color: #dddddd;
  --border-style: solid;
}

.selected-items-container ion-item ion-button {
  --color: var(--ion-color-primary);
  margin: 0;
}

.sub-label {
  font-size: 0.8rem;
  color: #666;
  margin-left: 0.5rem;
}

.centered-text {
  height: 100%;
  width: 100%;
  display: flex;
  text-align: center;
  justify-content: center;
  align-items: center;
}

.centered-text ion-text {
  width: 75%;
  font-size: 0.9rem;
  color: #666;
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 0.5rem 1rem;
}
</style>
