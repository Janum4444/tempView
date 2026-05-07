<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>
        <div>
          {{ $t('userAccess') }}
          <p class="subtitle">
            {{ $t('manageUserAccess') }}
          </p>
        </div>

        <div class="button-area">
          <ion-button
            v-if="removeRolesEnabled"
            @click="removeRoles"
            class="link"
            :disabled="!isEnabled || componentLoading"
            >{{ $t('removeRoles') }}</ion-button
          >
          <ion-button
            @click="exportData"
            class="link"
            :disabled="visibleRoles.length === 0 || componentLoading"
            >{{ $t('exportData') }}</ion-button
          >
          <ion-button
            @click="manageAccess"
            color="primary"
            :disabled="componentLoading"
            >{{ $t('manageAccess') }}</ion-button
          >
        </div>
      </ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <SystemManagedRoles :visibleRoles="visibleRoles" :loading="componentLoading" />
      <div v-if="componentLoading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p class="loading-text">{{ loadingMessage || $t('loadingUserAccess') }}</p>
      </div>

      <div v-else-if="!componentLoading">
        <div class="filter-area">
          <div class="search-row">
            <ion-searchbar
              placeholder="Search by Role"
              class="custom"
              @ionInput="(e) => (searchTerm = e.target.value)"
              @ionClear="() => (searchTerm = '')"
              :debounce="500"
            />
          </div>
          <!-- custom selects to filter by application organization or tenant -->
          <CustomSelect
            :selectArray="applications"
            keyField="id"
            valueField="id"
            display="displayName"
            placeholder="Select Application"
            @select-value="
              (value) =>
                Object.keys(value).length > 0
                  ? (selectedApplication = value)
                  : (selectedApplication = null)
            "
          />
          <CustomSelect
            :selectArray="organizations"
            keyField="id"
            valueField="id"
            display="displayName"
            placeholder="Select Organization"
            @select-value="
              (value) =>
                Object.keys(value).length > 0
                  ? (selectedOrganization = value)
                  : (selectedOrganization = null)
            "
          />
          <CustomSelect
            :selectArray="tenants"
            keyField="id"
            valueField="id"
            display="displayName"
            placeholder="Select Tenant"
            @select-value="
              (value) =>
                Object.keys(value).length > 0
                  ? (selectedTenant = value)
                  : (selectedTenant = null)
            "
          />
        </div>

        <ion-grid class="tableGrid">
          <TableHeader
            :columns="columns"
            :actions-column="false"
            :select-all="removeRolesEnabled"
            @selectAll="(value) => selectAllRoles(value)"
          ></TableHeader>

          <template v-for="group in groupedVisibleRoles" :key="group.application.id">
            <div class="group-header">
              <div class="group-title">
                <ion-icon :icon="gridOutline" class="group-icon" />
                <span>{{ group.application.displayName }}</span>
              </div>
              <ion-button
                class="manage-roles-btn"
                size="small"
                @click="manageRoles(group.application.id)"
              >
                {{ $t('manageRoles') || 'Manage Roles' }}
              </ion-button>
            </div>

            <ion-row v-for="role in group.roles" :key="role.id" class="role-row">
              <ion-col v-if="removeRolesEnabled" size="0.5" class="compact-col">
                <ion-checkbox
                  v-model="role.selected"
                  :checked="role.selected"
                ></ion-checkbox>
              </ion-col>
              <ion-col size="2" class="compact-col">{{ role.displayName }}</ion-col>
              <ion-col size="2.5" class="compact-col">{{
                role.organization?.displayName ||
                role.groups?.map((g) => g.displayName || g.name).join(', ') ||
                'N/A'
              }}</ion-col>

              <ion-col size="2" class="compact-col">{{
                role.tenant?.displayName ||
                virtualTenantName(role.virtualTenantId) ||
                'N/A'
              }}</ion-col>
            </ion-row>
          </template>
        </ion-grid>
      </div>
      <div v-else class="loading-container">
        <p class="loading-text">{{ $t('noManageableRolesFound') }}</p>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonGrid,
  IonButton,
  IonCheckbox,
  IonSearchbar,
  IonSpinner,
  IonIcon,
  alertController,
  modalController,
} from '@ionic/vue'
import { gridOutline } from 'ionicons/icons'
import { onMounted, ref, computed, watch } from 'vue'
import { useUsersStore } from '@/store/users'
import { expandRoles } from '@/utils/expandRoles'
import TableHeader from '@/components/shared/TableHeader.vue'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { useUserCreationStore } from '@/store/userCreation'
import UserSetupModal from '@/components/modals/user/UserSetupModal.vue'
import ManageRolesModal from '@/components/modals/user/ManageRolesModal.vue'
import { transformRolesAndRulesToApplicationSummary } from '@/utils/transformRolesAndRulesToApplicationSummary'
import { transformLegacyRolesToNative } from '@/utils/transformLegacyRolesToNative'
import SystemManagedRoles from './SystemManagedRoles.vue'
import { useAuthStore } from '@/store/auth'
import * as XLSX from 'xlsx'
import { useRolesStore } from '@/store/roles'
import i18n from '@/locale/i18n'
import { useApplicationStore } from '@/store/applications'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { UserFeatureFlags } from '@/common/FeatureFlags'
const t = i18n.global.t

const componentLoading = ref(false)
const loadingMessage = ref('')

const vendorFlags = useVendorFeatureFlags()
const removeRolesEnabled = computed(() => {
  return true
})

const roles = ref([])
const visibleRoles = ref([])
const legacyMetadata = ref({}) // Store metadata by applicationId -> virtualTenantId -> metadata array
const usersStore = useUsersStore()
const userCreationStore = useUserCreationStore()
const columns = [
  { id: '1', displayName: t('role'), field: 'role', size: 2, sortable: true },
  {
    id: '3',
    displayName: t('organizationGroup'),
    field: 'organization',
    size: 2.5,
    sortable: true,
  },
  {
    id: '4',
    displayName: t('tenant'),
    field: 'tenant',
    size: 2,
    sortable: true,
  },
]
const selectedApplication = ref(null)
const selectedOrganization = ref(null)
const selectedTenant = ref(null)
const searchTerm = ref('')
const applications = computed(() => {
  return roles.value.map((role) => role.application).filter((app) => app !== null)
})
const organizations = computed(() => {
  return roles.value.map((role) => role.organization).filter((org) => org !== null)
})
const tenants = computed(() => {
  return roles.value.map((role) => role.tenant).filter((tenant) => tenant !== null)
})
const groupedVisibleRoles = computed(() => {
  const groups: Record<string, any> = {}

  visibleRoles.value.forEach((role) => {
    const app = role.application || {
      id: 'no-app',
      displayName: t('noApplication') || 'No Application',
    }
    const appId = app.id || 'no-app'

    if (!groups[appId]) {
      groups[appId] = {
        application: {
          ...app,
          displayName:
            app.displayName || app.name || t('noApplication') || 'No Application',
        },
        roles: [],
      }
    }
    groups[appId].roles.push(role)
  })

  return Object.values(groups).sort((a: any, b: any) => {
    if (a.application.id === 'no-app') return 1
    if (b.application.id === 'no-app') return -1
    return a.application.displayName.localeCompare(b.application.displayName)
  })
})

const isEnabled = computed(() => {
  return visibleRoles.value.some((role) => role.selected)
})
const selectAllRoles = (value) => {
  roles.value.forEach((role) => {
    role.selected = value
  })

  visibleRoles.value.forEach((role) => {
    role.selected = value
  })
}
const filterRoles = () => {
  visibleRoles.value = roles.value.filter((role) => {
    return (
      (!selectedApplication.value ||
        role.application?.id === selectedApplication.value.id) &&
      (!selectedOrganization.value ||
        role.organization?.id === selectedOrganization.value.id) &&
      (!selectedTenant.value || role.tenant?.id === selectedTenant.value.id) &&
      (!searchTerm.value ||
        role.displayName.toLowerCase().includes(searchTerm.value.toLowerCase()))
    )
  })
}

const createParentOrgsCache = (roles) => {
  const parentOrgsCache = new Map()

  // Extract parent organizations from all roles (legacy and non-legacy)
  roles.forEach((role) => {
    if (Array.isArray(role.organizations)) {
      role.organizations.forEach((org) => {
        // For virtual tenants and tenants, use them as their own parent
        if (org.classification === 'virtualTenant' || org.classification === 'tenant') {
          parentOrgsCache.set(org.id, [org])
        } else {
          // For other organizations, find their virtual tenant parent if available
          const vtParent = role.organizations.find(
            (o) => o.classification === 'virtualTenant' || o.classification === 'tenant'
          )
          if (vtParent) {
            parentOrgsCache.set(org.id, [vtParent])
          } else {
            parentOrgsCache.set(org.id, [])
          }
        }
      })
    }
    // Also check if the role itself has an organization with parents
    if (role.organization?.parents?.length > 0) {
      // Map this organization to its parents
      parentOrgsCache.set(role.organization.id, role.organization.parents)
    }
  })

  return parentOrgsCache
}

const prepareUser = async () => {
  try {
    componentLoading.value = true
    loadingMessage.value = t('loadingUserRoles')

    if (!usersStore.getCurrentUser || !usersStore.getCurrentUser.id) {
      console.error('Current user is not set.')
      return
    }

    const response = await usersStore.fetchRolesForUser(usersStore.getCurrentUser.id)

    if (!response || !response.data || !response.data.listRolesForUser) {
      console.error('Invalid response structure:', response)
      return
    }

    roles.value = response.data.listRolesForUser.items

    if (!Array.isArray(roles.value)) {
      console.error('Invalid roles structure:', roles.value)
      return
    }

    // Create initial parent organizations cache from symlink roles
    const initialParentOrgsCache = createParentOrgsCache(roles.value)

    const legacyRoles = response.data.listRolesForUser.items.filter(
      (role) => role.isLegacyRoleSymLink
    )
    userCreationStore.setLegacySymLinkRoles(legacyRoles)
    const groupedByApp = legacyRoles.reduce((acc, role) => {
      role.applications.forEach((app) => {
        // Only include legacy applications
        if (app.classification === 'LEGACY') {
          if (!acc[app.id]) {
            acc[app.id] = {
              ...app,
              virtualTenantIds: [],
            }
          }
          role.organizations.forEach((org) => {
            if (
              org.classification === 'virtualTenant' ||
              org.classification === 'region'
            ) {
              acc[app.id].virtualTenantIds.push(org.id)
            }
          })
        }
      })
      return acc
    }, {})

    // Process legacy applications if any exist
    if (Object.keys(groupedByApp).length > 0) {
      await Promise.all(
        Object.values(groupedByApp).map(async (app) => {
          const application = app as any
          const uniqueVirtualTenantIds = application.virtualTenantIds.filter(
            (id, index, self) => self.indexOf(id) === index
          )
          try {
            await usersStore.fetchLegacyUser(
              usersStore.getCurrentUser.id,
              application?.clientId,
              application?.id,
              uniqueVirtualTenantIds
            )
            const legacyUser = usersStore.getCurrentLegacyUsersByApplicationId(
              application.id
            )

            const legacyRoles = await transformLegacyRolesToNative(
              legacyUser.user,
              application,
              initialParentOrgsCache
            )

            // Transform and store metadata from legacy user
            if (legacyUser.user?.virtualTenantOrganizations) {
              const transformedMetadata = []
              legacyUser.user.virtualTenantOrganizations.forEach((vto) => {
                if (vto.metadata) {
                  Object.entries(vto.metadata).forEach(([key, value]) => {
                    // Determine value type
                    let valueType = 'string'
                    if (typeof value === 'boolean') valueType = 'boolean'
                    else if (typeof value === 'number') valueType = 'number'

                    transformedMetadata.push({
                      key,
                      valueType,
                      defaultValue: value,
                      id: `${key}_${vto.virtualTenantId}`,
                      attributeName: key,
                      virtualTenantId: vto.virtualTenantId,
                      value,
                    })
                  })
                }
              })

              // Store metadata by application and virtual tenant
              if (!legacyMetadata.value[application.id]) {
                legacyMetadata.value[application.id] = {}
              }

              legacyUser.user.virtualTenantOrganizations.forEach((vto) => {
                if (vto.metadata) {
                  legacyMetadata.value[application.id][vto.virtualTenantId] =
                    transformedMetadata.filter(
                      (m) => m.virtualTenantId === vto.virtualTenantId
                    )
                }
              })
            }

            roles.value = roles.value.filter((r) => !r.isLegacyRoleSymLink)
            roles.value = [...roles.value, ...legacyRoles.roles]
          } catch (error) {
            console.error('Failed to fetch user for legacy app:', error)
          }
        })
      )
    }
    roles.value = expandRoles(roles.value)
    filterRoles()
    roles.value = roles.value.map((role) => ({
      ...role,
      selected: role.selected ?? false,
    }))
  } catch (error) {
    console.error('Error in prepareUser:', error)
    loadingMessage.value = 'Something went wrong.'
  } finally {
    componentLoading.value = false
    loadingMessage.value = ''
  }
}

onMounted(async () => {
  await prepareUser()
})

const prepareUserCreationStore = async () => {
  userCreationStore.createUserData('profileData', usersStore.getCurrentUserProfile)
  userCreationStore.setActiveUser(usersStore.getCurrentUserProfile)

  // Create parent organizations cache from ALL roles (after legacy transformation)
  const parentOrgsCache = createParentOrgsCache(roles.value)

  // Expand roles: for each organization and each tenant, create a new role record
  const rolesForSummary = []
  for (const role of roles.value) {
    const orgs =
      Array.isArray(role.organizations) && role.organizations.length
        ? role.organizations
        : role.organization
          ? [role.organization]
          : []
    const tenantsList =
      Array.isArray(role.tenants) && role.tenants.length
        ? role.tenants
        : role.tenant
          ? [role.tenant]
          : []
    const sources = [...orgs, ...tenantsList]
    if (sources.length === 0) {
      rolesForSummary.push(role)
    } else {
      for (const src of sources) {
        rolesForSummary.push({
          ...role,
          organization: src,
        })
      }
    }
  }
  const applicationSummaryData = await transformRolesAndRulesToApplicationSummary(
    rolesForSummary,
    usersStore.currentUser.rules,
    parentOrgsCache
  )

  userCreationStore.setUpdateData(applicationSummaryData)

  // Set metadata for each application's virtual tenants
  Object.keys(legacyMetadata.value).forEach((appId) => {
    Object.keys(legacyMetadata.value[appId]).forEach((vtId) => {
      userCreationStore.setMetadata(appId, vtId, legacyMetadata.value[appId][vtId])
    })
  })
}

const manageAccess = async () => {
  componentLoading.value = true
  loadingMessage.value = t('preparingUserManagement')

  try {
    await prepareUserCreationStore()

    const userApplications = roles.value.map((role) => role.application?.id)
    const uniqueApplications = [...new Set(userApplications)].filter(
      (appId) => appId !== undefined
    )

    const modal = await modalController.create({
      component: UserSetupModal,
      cssClass: 'xxlarge',
      componentProps: {
        mode: 'modify',
        userApplications: uniqueApplications,
        startStep: 2, // ProfileStepperStep.APPLICATIONS - skip profile step for modify
        appsSelected: [...uniqueApplications],
      },
      backdropDismiss: false,
    })

    await modal.present()
    modal.onDidDismiss().then(async () => {
      await prepareUser()
    })
  } catch (error) {
    console.error('Error in manageAccess:', error)
    loadingMessage.value = 'Something went wrong.'
  } finally {
    componentLoading.value = false
    loadingMessage.value = ''
  }
}

const manageRoles = async (applicationId?: string) => {
  componentLoading.value = true
  loadingMessage.value = t('preparingUserManagement')

  try {
    await prepareUserCreationStore()

    const modal = await modalController.create({
      component: ManageRolesModal,
      cssClass: 'xxlarge',
      componentProps: {
        initialApplicationId: applicationId,
      },
      backdropDismiss: false,
    })

    await modal.present()
    modal.onDidDismiss().then(async () => {
      await prepareUser()
    })
  } catch (error) {
    console.error('Error in manageRoles:', error)
    loadingMessage.value = 'Something went wrong.'
  } finally {
    componentLoading.value = false
    loadingMessage.value = ''
  }
}

const removeRoles = async () => {
  const alert = await alertController.create({
    header: 'Confirm',
    message: 'Are you sure you want to remove the selected roles?',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
      },
      {
        text: 'Confirm',
        handler: async () => {
          try {
            componentLoading.value = true
            loadingMessage.value = t('removingRoles')

            const usersStore = useUsersStore()
            const userCreationStore = useUserCreationStore()
            const authStore = useAuthStore()
            const applicationsStore = useApplicationStore()

            await prepareUserCreationStore()

            const userContextRoleIds = usersStore.currentUserContext || []
            const userId = usersStore.getCurrentUser.id
            const tenantId = authStore.getTenantId
            const selectedRoles = visibleRoles.value.filter((r) => r.selected)

            userCreationStore.removeRoles(selectedRoles)

            const inProgressApps = userCreationStore.getInProgressUserApplications

            let modernApps = []
            let classicApps = []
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
            await userCreationStore.updateUserWithUserContext(
              userContextRoleIds,
              userId,
              tenantId,
              modernApps,
              classicApps
            )

            await prepareUser()
          } catch (err) {
            console.error('Failed to remove roles', err)
          } finally {
            componentLoading.value = false
          }
        },
      },
    ],
  })
  await alert.present()
}

const exportData = async () => {
  componentLoading.value = true
  loadingMessage.value = t('preparingExport')

  try {
    const rolesStore = useRolesStore()

    const manageableData = roles.value.map((role) => ({
      'Role ID': role.id,
      'Resource ID': role.resourceId || '',
      'Display Name': role.displayName,
      Application: role.application?.displayName || 'N/A',
      Tenant: role.tenant?.displayName || 'N/A',
      Organization: role.organization?.displayName || 'N/A',
      'System Managed Role': t('no'),
    }))

    const currentUserRoles = usersStore.currentUser?.roles || []
    const systemRoles = currentUserRoles.filter(
      (role) =>
        !roles.value.some((manageableRole) => manageableRole.name === role.name) &&
        !role.name.includes('Legacy Role')
    )

    const enhancedSystemRoles = await Promise.all(
      systemRoles.map(async (role) => {
        const fullRole = await rolesStore.fetchRoleById(role.id)
        return fullRole || role
      })
    )

    const systemManagedData = enhancedSystemRoles.map((role) => ({
      'Role ID': role.id,
      'Resource ID': role.resourceId || '',
      'Display Name': role.displayName || role.name,
      Application: role.applications?.length
        ? role.applications[0].displayName
        : role.application?.displayName || 'N/A',
      Tenant: role.tenants?.length
        ? role.tenants[0].displayName
        : role.tenant?.displayName || 'N/A',
      Organization: role.organizations?.length
        ? role.organizations[0].displayName
        : role.organization?.displayName || 'N/A',
      'System Managed Role': t('yes'),
    }))

    const data = [...manageableData, ...systemManagedData]

    const worksheet = XLSX.utils.json_to_sheet(data)

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Roles')

    const workbookName =
      usersStore.getCurrentUserProfile.lastName +
      '_' +
      usersStore.getCurrentUserProfile.firstName +
      '_Roles.xlsx'

    XLSX.writeFile(workbook, workbookName)
  } catch (error) {
    console.error('Error exporting data:', error)
    loadingMessage.value = 'Something went wrong.'
  } finally {
    componentLoading.value = false
    loadingMessage.value = ''
  }
}
const virtualTenantName = (virtualTenantId) => {
  const organizationStore = useAuthStore()
  const vt = organizationStore.getOrganizationNameById(virtualTenantId)
  return vt
}
watch([selectedApplication, selectedOrganization, selectedTenant, searchTerm], () => {
  filterRoles()
})
</script>

<style scoped>
ion-row {
  align-items: center;
}

ion-col {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

ion-button.link {
  --background: transparent;
  --color: var(--ion-color-primary);
  --border-color: var(--ion-color-primary);
  --border-width: 1px;
  --border-style: solid;
}

.button-area {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 1.25rem;
}

.filter-area {
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  gap: 1.25rem;
  align-items: center;
  margin-bottom: 1.25rem;
}

custom-select {
  width: 20rem;
}

.search-row {
  width: 20rem;
}

ion-card-title {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
}

p.subtitle {
  font-size: 1rem;
  font-weight: 400;
  font-family: 'Inter', sans-serif;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.loading-text {
  margin-top: 1rem;
  font-size: 1rem;
  color: var(--ion-color-medium);
  font-family: 'Inter', sans-serif;
}

ion-spinner {
  width: 2rem;
  height: 2rem;
  color: var(--ion-color-primary);
}

ion-card-title:only-child {
  margin-bottom: 0;
}

.tableGrid {
  padding: 0;
}

:deep(.headerRow) {
  background: #ebf1f5;
  border: 1px solid #d1d9e0;
  border-radius: 6px;
  padding: 2px 8px;
  margin-bottom: 1rem;
  color: #333;
  font-weight: 500;
}

.group-header {
  background: #f4f8fb;
  border: 1px solid #006c93;
  border-radius: 6px;
  margin: 1rem 0 0.5rem 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 1rem;
  flex-wrap: nowrap;
}

.group-title {
  display: flex;
  width: fit-content;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  color: #006c93;
  font-size: 1rem;
}

.manage-roles-btn {
  --background: #006c93;
  --color: white;
  --border-radius: 4px;
  --padding-start: 1rem;
  --padding-end: 1rem;
  font-weight: 500;
  margin: 0;
  font-size: 0.85rem;
}

.group-icon {
  font-size: 1.15rem;
}

.role-row {
  border: 1px solid #e0e6ed;
  border-radius: 6px;
  margin: 0.4rem 0;
  background: #fff;
  transition: box-shadow 0.2s ease;
}

.role-row:hover {
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.compact-col {
  padding: 0.4rem 0.5rem;
  font-size: 0.95rem;
}

ion-checkbox {
  --size: 1.15rem;
}
</style>
