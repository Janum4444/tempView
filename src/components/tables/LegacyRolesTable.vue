<template>
  <div class="info-box" v-if="isEvolution">
    <p>
      {{
        $t('selectedOrganizations', {
          orgs: [...new Set(organizations.map((org) => org.displayName))].reduce(
            (acc, name, idx, arr) => {
              if (idx === 0) return name
              if (idx === arr.length - 1) return acc + ' and ' + name
              return acc + ', ' + name
            },
            ''
          ),
        })
      }}
    </p>
  </div>

  <div class="toolbar">
    <div class="search-row">
      <ion-searchbar
        placeholder="Search by Role Name"
        class="custom"
        :debounce="500"
        @ionInput="(e) => handleSearch('role', e.target.value)"
        @ionClear="() => handleClear('role')"
        :value="searchTerms.role"
        data-testid="role-search"
      />
    </div>
    <div class="search-row">
      <ion-searchbar
        placeholder="Search by Organization Name"
        class="custom"
        :debounce="500"
        @ionInput="(e) => handleSearch('organization', e.target.value)"
        @ionClear="() => handleClear('organization')"
        :value="searchTerms.organization"
        data-testid="organization-search"
      />
    </div>
  </div>

  <ion-grid class="tableGrid">
    <ion-loading :is-open="loading" message="Loading roles..." />
    <TableHeader :columns="columns" :actions-column="false" />
    <div>
      <template v-if="isSingleSelect">
        <template v-for="group in rolesByOrganization" :key="group.org.id">
          <ion-radio-group
            :value="selectedRolesByOrg[group.org.id]"
            @ionChange="(e) => onOrgSingleSelectChange(group.org.id, e)"
            class="org-radio-group"
          >
            <SingleSelectRolesTableRow
              v-for="role in group.roles"
              :key="`${role.id}::${role.organization?.id ?? 'none'}`"
              :role="role"
              :columns="columns"
            />
          </ion-radio-group>
          <div class="org-group-spacer"></div>
        </template>
      </template>
      <div v-else>
        <RolesListTableRow
          v-for="role in visibleRolesList"
          :key="
            role.organizationId
              ? role.id + role.organizationId + role.selected
              : role.id + role.selected
          "
          :role="role"
          :columns="columns"
          :applicationId="applicationId"
          @roleChange="(value) => emits('roleChange', value)"
        />
      </div>
    </div>

    <ion-row class="table-body-row" v-if="visibleRolesList?.length === 0">
      <ion-col size="8" class="ion-text-center">
        <p>No Roles found</p>
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script setup lang="ts">
import TableHeader from '@/components/shared/TableHeader.vue'
import RolesListTableRow from '@/components/tables/RolesListTableRow.vue'
import SingleSelectRolesTableRow from '@/components/tables/SingleSelectRolesTableRow.vue'
import { useAppStore } from '@/store/app'
import { useRolesStore } from '@/store/roles'
import { useAuthStore } from '@/store/auth'
import { useApplicationStore } from '@/store/applications'
import { IonGrid, IonRow, IonCol, IonSearchbar, IonRadioGroup } from '@ionic/vue'
import { onMounted, ref, watch, computed } from 'vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useOrganizationsStore } from '@/store/organizations'

const props = defineProps({
  applicationId: {
    type: String,
    required: true,
  },
  organizations: {
    type: Array as () => any[],
    default: () => [],
  },
  groups: {
    type: Array as () => any[],
    default: () => [],
  },
  isEvolution: {
    type: Boolean,
    default: false,
  },
})

const emits = defineEmits(['roleChange'])

// Stores
const appStore = useAppStore()
const rolesStore = useRolesStore()
const applicationStore = useApplicationStore()
const userCreationStore = useUserCreationStore()

// Reactive data
const visibleRolesList = ref<any[]>([])
const rolesList = ref<any[]>([])
const searchTerms = ref({
  role: '',
  organization: '',
})
const loading = ref(false)
const selectedRolesByOrg = ref<Record<string, any>>({})

// Table columns
const columns = [
  { id: '1', displayName: '', sortable: false, field: 'toggle', size: 1.5 },
  { id: '2', displayName: 'Role Name', sortable: false, field: 'displayName', size: 3 },
  {
    id: '3',
    displayName: 'Organization',
    sortable: false,
    field: 'organizationName',
    size: 3,
  },
]

// Computed properties
const organizationIds = computed(() => props.organizations?.map((org) => org.id) || [])

const isSingleSelect = computed(() => {
  const currentAppClientId = applicationStore.getApplicationClientIdById(
    props.applicationId
  )
  const TLM_ID = import.meta.env.VITE_APP_TLM_CLIENT_ID
  const HIRECLICK_ID = import.meta.env.VITE_APP_HIRECLICK_CLIENT_ID
  return currentAppClientId === TLM_ID || currentAppClientId === HIRECLICK_ID
})

// detect AHR client id once
const AHR_CLIENT_ID = import.meta.env.VITE_APP_AHR_CLIENT_ID
// determine whether this component instance is for AHR app
const currentAppClientIdForComponent = applicationStore.getApplicationClientIdById(
  props.applicationId
)
const isAhrAppForComponent = currentAppClientIdForComponent === AHR_CLIENT_ID

// Group roles by organization for single-select UI clarity
const rolesByOrganization = computed(() => {
  const groups: Record<string, { org: any; roles: any[] }> = {}
  visibleRolesList.value.forEach((role) => {
    const orgId = role.organization?.id || 'none'
    if (!groups[orgId]) {
      groups[orgId] = {
        org: props.organizations.find((o) => o.id === orgId) ||
          role.organization || { id: orgId, displayName: role.organizationName },
        roles: [],
      }
    }
    groups[orgId].roles.push(role)
  })
  return Object.values(groups)
})

// add helper normalizer to strip composite ids like "client:vt" -> "vt" or "prefix:id" -> "id"
const normalizeId = (id?: string | null) =>
  typeof id === 'string' && id.includes(':') ? id.split(':')[1] : id || ''

// Process legacy roles
const processLegacyRoles = (roles: any[]) => {
  const selectedOrgs: any[] = Array.isArray(props.organizations)
    ? props.organizations
    : []
  const orgById = new Map<string, any>(selectedOrgs.map((o) => [o.id, o]))
  const inProgApp = userCreationStore.getInProgressApplicationById(props.applicationId)
  const inProgressRoles: any[] = Array.isArray(inProgApp?.roles) ? inProgApp.roles : []

  // use component-level AHR flag
  const isAhrApp = isAhrAppForComponent

  roles.forEach((role) => {
    // For AHR app: selection is determined only by role id (roles are unique across orgs)
    if (isAhrApp) {
      // Try to infer organization from role name prefix (e.g. "0612 - BaseUser")
      const nameSource = (role.name || role.displayName || '').toString()
      const prefix = nameSource.split(' - ')[0].trim()
      let orgInfo = null
      if (prefix) {
        const token = prefix.toLowerCase()
        for (const o of selectedOrgs) {
          if (
            (o.name && o.name.toString().toLowerCase().includes(token)) ||
            (o.displayName && o.displayName.toString().toLowerCase().includes(token)) ||
            (o.description && o.description.toString().toLowerCase().includes(token))
          ) {
            orgInfo = o
            break
          }
        }
      }

      // If we found a matching org from the in-progress app organizations, use it for display
      if (orgInfo) {
        role.organization = {
          id: orgInfo.id,
          displayName: orgInfo.displayName || orgInfo.name,
          description: orgInfo.description || '',
          parents: orgInfo.parents || [],
        }
        role.organizationName =
          orgInfo.description && orgInfo.description !== orgInfo.displayName
            ? `${orgInfo.displayName} - ${orgInfo.description}`
            : orgInfo.displayName || orgInfo.name
      } else {
        // fall back to any available org data on the role (may be virtualTenant)
        const roleOrgId = normalizeId(role.organization?.id)
        const fallbackOrgInfo = orgById.get(roleOrgId)
        const orgDisplayName =
          fallbackOrgInfo?.displayName ||
          role.organization?.displayName ||
          role.organization?.name ||
          ''
        const orgDescription =
          fallbackOrgInfo?.description || role.organization?.description || ''
        role.organizationName =
          orgDescription && orgDescription !== orgDisplayName
            ? `${orgDisplayName} - ${orgDescription}`
            : orgDisplayName
      }

      role.selected = inProgressRoles.some(
        (sr) => sr?.id?.toLowerCase() === role?.id?.toLowerCase()
      )
      // keep the role in the list (no org filtering)
      // nothing to filter out for AHR
      return
    }

    // Non-AHR behavior: normalize the role's organization id (strip any "prefix:id" composite)
    const organizationId = normalizeId(role.organization?.id).toLowerCase()

    if (props.organizations.some((org) => org.id === organizationId)) {
      // we need to get the information from the organizationStore to populate displayName and description
      const orgInfo = orgById.get(organizationId)
      // Use organization information directly from the role data
      const orgDisplayName =
        orgInfo?.displayName || role.organization?.displayName || role.organization?.name
      const orgDescription = orgInfo?.description || role.organization?.description || ''

      // Format the organization name for display
      role.organizationName =
        orgDescription && orgDescription !== orgDisplayName
          ? `${orgDisplayName} - ${orgDescription}`
          : orgDisplayName
      // Check if role is selected - match by role ID and organization
      role.selected = inProgressRoles.some((sr) => {
        // Case-insensitive role ID comparison
        if (sr?.id?.toLowerCase() !== role?.id?.toLowerCase()) return false

        // Normalize in-progress organization id and compare
        const srOrgId = normalizeId(sr?.organization?.id).toLowerCase()
        if (srOrgId && srOrgId === organizationId) return true

        // Then check parents: normalize parent ids when comparing to selected orgs
        if (sr?.organization?.parents && Array.isArray(sr.organization.parents)) {
          return props.organizations.some((selectedOrg) =>
            sr.organization.parents.some(
              (parent) =>
                normalizeId(parent.id).toLowerCase() ===
                normalizeId(selectedOrg.id).toLowerCase()
            )
          )
        }

        return false
      })
    } else {
      // don't include that role
      rolesList.value = rolesList.value.filter((r) => r.id !== role.id)
    }
  })

  // Remove duplicates based on role ID and organization ID
  const deduplicatedRoles = rolesList.value.filter((role, index, arr) => {
    const key = `${role.id}-${role.organization?.id || 'none'}`
    return (
      arr.findIndex((r) => `${r.id}-${r.organization?.id || 'none'}` === key) === index
    )
  })

  rolesList.value = deduplicatedRoles
  visibleRolesList.value = deduplicatedRoles

  // Hydrate selected from in-progress for single select
  if (isSingleSelect.value) {
    hydrateSelectedFromInProgress()
  }
}

// Hydrate selected from in-progress
const hydrateSelectedFromInProgress = () => {
  const list = visibleRolesList.value
  if (!Array.isArray(list) || list.length === 0) {
    selectedRolesByOrg.value = {}
    return
  }
  const byOrg: Record<string, any> = {}

  // detect AHR app for single-select logic
  const currentAppClientId = applicationStore.getApplicationClientIdById(
    props.applicationId
  )
  const isAhrApp = Boolean(currentAppClientId && currentAppClientId === AHR_CLIENT_ID)

  rolesByOrganization.value.forEach((group) => {
    let match = null
    if (isAhrApp) {
      // match by role id only for AHR
      const inProg = userCreationStore.getInProgressApplicationById(props.applicationId)
      const inProgRoles: any[] = Array.isArray(inProg?.roles) ? inProg.roles : []
      match = group.roles.find((r: any) =>
        inProgRoles.some((ir) => ir.id?.toLowerCase() === r.id?.toLowerCase())
      )
    } else {
      match = group.roles.find((r: any) =>
        userCreationStore.isRoleSelected(props.applicationId, r.id, r.organization?.id)
      )
    }
    if (match) byOrg[group.org.id] = match
  })
  selectedRolesByOrg.value = byOrg
}

// Search and filter logic
const filterRoles = () => {
  if (!Array.isArray(rolesList.value)) return

  let filtered = [...rolesList.value]

  if (searchTerms.value.role) {
    filtered = filtered.filter((role) =>
      role.displayName?.toLowerCase().includes(searchTerms.value.role.toLowerCase())
    )
  }

  if (searchTerms.value.organization) {
    filtered = filtered.filter((role) =>
      role.organizationName
        ?.toLowerCase()
        .includes(searchTerms.value.organization.toLowerCase())
    )
  }

  filtered.sort((a, b) => {
    const nameA = (a.displayName || '').toString().toLowerCase()
    const nameB = (b.displayName || '').toString().toLowerCase()
    return nameA.localeCompare(nameB)
  })
  
  visibleRolesList.value = filtered
}

const fetchRoles = async () => {
  loading.value = true
  appStore.setLoading(true)
  try {
    const applicationRoles = await rolesStore.fetchClassicRoles(
      props.applicationId,
      props.organizations
    )

    if (applicationRoles) {
      // Handle the case where the response has a 'results' wrapper
      let rolesData: any[] = []

      // Check if response has results property
      if (applicationRoles.results && Array.isArray(applicationRoles.results)) {
        rolesData = applicationRoles.results
      } else if (Array.isArray(applicationRoles)) {
        rolesData = applicationRoles
      } else {
        console.warn('Unexpected applicationRoles structure:', applicationRoles)
        rolesData = []
      }

      // For AHR app: include a role only if the extracted organization id (strip any "client:vt" prefix)
      // matches one of the user's organizations. This ensures VT roles are shown only when the user
      // actually has that virtual tenant organization (not merely as a parent).
      const filteredRoles = rolesData.filter((role) => {
        // Determine role organization id (handle structures where role.organization may be object or string)
        let rawOrgId = undefined
        if (role.organization && typeof role.organization === 'object') {
          rawOrgId = role.organization.id ?? undefined
        } else if (role.organization) {
          rawOrgId = role.organization
        } else if (role.organizationId) {
          rawOrgId = role.organizationId
        }

        if (!rawOrgId) return false
        const extractedOrgId = rawOrgId.includes(':') ? rawOrgId.split(':')[1] : rawOrgId

        // For non-AHR apps, keep existing behavior: match organization id against props.organizations
        if (!isAhrAppForComponent) {
          return props.organizations.some((org) => org.id === extractedOrgId)
        }

        // For AHR apps: only include role if user explicitly has the virtual-tenant org id
        return props.organizations.some((org) => org.id === extractedOrgId)
      })

      // Remove duplicates before processing
      const deduplicatedRoles = filteredRoles.filter((role, index, arr) => {
        const key = `${role.id}-${role.organization?.id || 'none'}`
        return (
          arr.findIndex((r) => `${r.id}-${r.organization?.id || 'none'}` === key) ===
          index
        )
      })

      rolesList.value = deduplicatedRoles
      processLegacyRoles(deduplicatedRoles)

      rolesStore.setRoles(rolesList.value)

      filterRoles()
    }
  } catch (error) {
    console.error('Error fetching legacy roles:', error)
  } finally {
    appStore.setLoading(false)
    loading.value = false
  }
}

const handleSearch = async (searchType: 'role' | 'organization', value: string) => {
  searchTerms.value[searchType] = value
  filterRoles()
}

const handleClear = (searchType: 'role' | 'organization') => {
  searchTerms.value[searchType] = ''
  filterRoles()
}

// Single select handler
function onOrgSingleSelectChange(orgId: string, e: any) {
  const picked = e?.detail?.value as any
  if (!picked) return
  selectedRolesByOrg.value[orgId] = picked

  if (
    !userCreationStore.isRoleSelected(
      props.applicationId,
      picked.id,
      picked.organization?.id
    )
  ) {
    userCreationStore.addAssignment('roles', props.applicationId, picked)
    rolesStore.roleChange(picked, true)
    emits('roleChange', { role: picked, selected: true })
  }

  // Deselect other roles in this org
  rolesByOrganization.value
    .find((g) => g.org.id === orgId)
    ?.roles.forEach((r: any) => {
      if (r.id !== picked.id && r.selected) {
        rolesStore.roleChange(r, false)
        emits('roleChange', { role: r, selected: false })
        if (
          userCreationStore.isRoleSelected(props.applicationId, r.id, r.organization?.id)
        ) {
          userCreationStore.removeAssignment(
            'roles',
            props.applicationId,
            r.id,
            r.organization?.id
          )
        }
      }
    })
}

// Watchers
watch(
  [rolesList, () => searchTerms.value.role, () => searchTerms.value.organization],
  () => {
    filterRoles()
    if (isSingleSelect.value) {
      hydrateSelectedFromInProgress()
    }
  }
)

watch(
  () => userCreationStore.getInProgressApplicationById(props.applicationId)?.roles,
  () => {
    if (isSingleSelect.value) {
      hydrateSelectedFromInProgress()
    }
  },
  { deep: true }
)

watch(
  () => props.applicationId,
  async (newAppId, oldAppId) => {
    if (newAppId !== oldAppId) {
      rolesList.value = []
      visibleRolesList.value = []
      fetchRoles()
    }
  }
)

// Lifecycle
onMounted(() => {
  fetchRoles()
})
</script>

<style scoped>
/* ...existing styles... */
.search-row {
  width: 45%;
  margin: 1.25rem 0 1.25rem 0;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.info-box {
  padding: 1rem;
  background-color: rgb(0, 188, 212, 0.1);
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  color: #005b7a;
}

.info-box p {
  font-size: 1rem;
  display: inline-block;
  margin-bottom: 0rem;
}

.ion-text-center {
  width: 100%;
  display: flex;
  justify-content: center;
}

.org-radio-group {
  margin-bottom: 1rem;
}

.org-group-spacer {
  height: 1rem;
}
</style>
