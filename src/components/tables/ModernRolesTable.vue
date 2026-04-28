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
            role.organization
              ? role.id + role.organization.id + role.selected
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
const authStore = useAuthStore()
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
const groupIds = computed(() => props.groups?.map((group) => group.id) || [])
const allEntityIds = computed(() => [...organizationIds.value, ...groupIds.value])
const isSingleSelect = computed(() => {
  const currentAppClientId = applicationStore.getApplicationClientIdById(
    props.applicationId
  )
  const TLM_ID = import.meta.env.VITE_APP_TLM_CLIENT_ID
  const HIRECLICK_ID = import.meta.env.VITE_APP_HIRECLICK_CLIENT_ID
  return currentAppClientId === TLM_ID || currentAppClientId === HIRECLICK_ID
})

// Filter roles based on selected organizations and groups
const filterRolesBySelectedEntities = (roles: any[]) => {
  const selectedOrgIds = new Set(organizationIds.value)
  const selectedGroupIds = new Set(groupIds.value)

  return roles.filter((role) => {
    // Handle roles with organizations array
    if (Array.isArray(role.organizations) && role.organizations.length > 0) {
      return role.organizations.some((org) => selectedOrgIds.has(org.id))
    }

    // Handle roles with tenants array (treat as organizations)
    if (Array.isArray(role.tenants) && role.tenants.length > 0) {
      return role.tenants.some((tenant) => selectedOrgIds.has(tenant.id))
    }

    // Handle roles with groups array
    if (Array.isArray(role.groups) && role.groups.length > 0) {
      return role.groups.some((group) => selectedGroupIds.has(group.id))
    }

    // Handle single organization
    if (role.organization?.id) {
      return selectedOrgIds.has(role.organization.id)
    }

    return false
  })
}

// Process modern roles
const processModernRoles = (roles: any[]) => {
  const processedRoles: any[] = []
  const seenIds = new Set<string>()

  for (let i = 0; i < roles.length; i++) {
    const role = roles[i]

    // Handle group-based roles
    if (Array.isArray(role.groups) && role.groups.length > 0) {
      if (!seenIds.has(role.id)) {
        const groupNames = role.groups.map((g: any) => g.displayName || g.name || g.id)
        role.organizationName = `Groups: ${groupNames.join(', ')}`
        processedRoles.push(role)
        seenIds.add(role.id)
      }
    } else if (Array.isArray(role.organizations) && role.organizations.length > 0) {
      // Create separate entries for each organization
      role.organizations.forEach((org: any) => {
        if (!seenIds.has(`${role.id}-${org.id}`)) {
          const roleCopy = { ...role }
          roleCopy.organization = org
          roleCopy.organizationName = `${org.classification || 'Organization'} - ${
            org.displayName || org.name || ''
          }`
          delete roleCopy.organizations
          processedRoles.push(roleCopy)
          seenIds.add(`${role.id}-${org.id}`)
        }
      })
    } else if (Array.isArray(role.tenants) && role.tenants.length > 0) {
      // Handle tenants as organizations
      role.tenants.forEach((tenant: any) => {
        if (!seenIds.has(`${role.id}-${tenant.id}`)) {
          const roleCopy = { ...role }
          roleCopy.organization = tenant
          roleCopy.organizationName = `Tenant - ${
            tenant.displayName || tenant.name || ''
          }`
          delete roleCopy.tenants
          processedRoles.push(roleCopy)
          seenIds.add(`${role.id}-${tenant.id}`)
        }
      })
    } else {
      // Global role or role without specific org/tenant/group assignment
      if (!seenIds.has(role.id)) {
        role.organizationName = 'Global'
        processedRoles.push(role)
        seenIds.add(role.id)
      }
    }
  }

  roles.splice(0, roles.length, ...processedRoles)

  // Sort by organization name then role name
  roles.sort((a, b) => {
    if (a.organizationName < b.organizationName) return -1
    if (a.organizationName > b.organizationName) return 1
    if (a.displayName < b.displayName) return -1
    if (a.displayName > b.displayName) return 1
    return 0
  })

  // Mark as selected if in progress
  const applicationSummaryRoles =
    userCreationStore.getInProgressApplicationById(props.applicationId)?.roles || []
  roles.forEach((role) => {
    if (Array.isArray(role.groups) && role.groups.length > 0) {
      const isSelected = applicationSummaryRoles?.find((summaryRole) => {
        if (summaryRole.id !== role.id) return false
        if (Array.isArray(summaryRole.groups) && summaryRole.groups.length > 0) {
          const roleGroupIds = role.groups.map((g: any) => g.id)
          const summaryGroupIds = summaryRole.groups.map((g: any) => g.id)
          return roleGroupIds.some((gId) => summaryGroupIds.includes(gId))
        }
        return false
      })
      if (isSelected) {
        role.selected = true
      }
    } else {
      const isSelected = applicationSummaryRoles?.find(
        (summaryRole) =>
          summaryRole.id === role.id &&
          summaryRole.organization?.id === role.organization?.id
      )
      if (isSelected) {
        role.selected = true
      }
    }
  })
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
  visibleRolesList.value = filtered
}

const fetchRoles = async ({
  searchType,
  searchValue,
  offset,
  isLoadMore,
}: {
  searchType?: 'role' | 'organization'
  searchValue?: string
  offset?: number
  isLoadMore?: boolean
} = {}) => {
  loading.value = true
  appStore.setLoading(true)
  try {
    rolesStore.setRoles(isLoadMore ? rolesStore.roles : [])
    let applicationRoles = await rolesStore.fetchRoles(
      authStore.getUserContextRoles,
      props.applicationId,
      allEntityIds.value,
      searchType === 'organization' ? searchValue : null,
      searchType === 'role' ? searchValue : null,
      offset
    )

    if (Array.isArray(applicationRoles)) {
      applicationRoles = filterRolesBySelectedEntities(applicationRoles)
      processModernRoles(applicationRoles)

      if (isLoadMore) {
        visibleRolesList.value = [...visibleRolesList.value, ...applicationRoles]
        rolesList.value = [...rolesList.value, ...applicationRoles]
        rolesStore.setRoles([...rolesStore.roles, ...applicationRoles])
      } else {
        rolesList.value = applicationRoles
        visibleRolesList.value = applicationRoles
        rolesStore.setRoles(applicationRoles)
      }

      filterRoles()
      hydrateSelectedFromInProgress()
    }
  } catch (error) {
    console.error('Error fetching modern roles:', error)
  } finally {
    appStore.setLoading(false)
    loading.value = false
  }
}

const handleSearch = async (searchType: 'role' | 'organization', value: string) => {
  searchTerms.value[searchType] = value
  if (value.trim()) {
    await fetchRoles({ searchType, searchValue: value })
  } else {
    filterRoles()
  }
}

const handleClear = (searchType: 'role' | 'organization') => {
  searchTerms.value[searchType] = ''
  fetchRoles()
}

// Hydrate selected from in-progress
const hydrateSelectedFromInProgress = () => {
  const list = visibleRolesList.value
  if (!Array.isArray(list) || list.length === 0) {
    selectedRolesByOrg.value = {}
    return
  }
  const byOrg: Record<string, any> = {}
  rolesByOrganization.value.forEach((group) => {
    const match = group.roles.find((r: any) =>
      userCreationStore.isRoleSelected(props.applicationId, r.id, r.organization?.id)
    )
    if (match) byOrg[group.org.id] = match
  })
  selectedRolesByOrg.value = byOrg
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

// Watchers
watch(
  [rolesList, () => searchTerms.value.role, () => searchTerms.value.organization],
  () => {
    filterRoles()
    hydrateSelectedFromInProgress()
  }
)

watch(
  () => rolesStore.roles,
  (newRoles) => {
    if (Array.isArray(newRoles)) {
      visibleRolesList.value = newRoles
      rolesList.value = newRoles
      filterRoles()
      hydrateSelectedFromInProgress()
    }
  },
  { deep: true }
)

// If in-progress roles change elsewhere, keep radio selection in sync
watch(
  () => userCreationStore.getInProgressApplicationById(props.applicationId)?.roles,
  () => hydrateSelectedFromInProgress(),
  { deep: true }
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
