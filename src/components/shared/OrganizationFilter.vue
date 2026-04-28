<template>
  <div class="select-with-filter">
    <CustomSelect
      class="select-filter"
      :selectArray="classificationArray"
      keyField="name"
      valueField="name"
      display="displayName"
      :default-selected="selectedClassification"
      :searchFunction="false"
      @selectValue="handleOrganizationTypeChange"
      :rounded-right-corners="false"
      :omni-select="true"
    />
    <CustomSelect
      :selectArray="formattedOrganizations"
      keyField="id"
      valueField="id"
      display="formattedDisplay"
      :placeholder-value="placeholder"
      :searchFunction="true"
      @searchFunction="searchOrganizations"
      @selectValue="handleSelectValue"
      :default-selected="defaultOrganization ? defaultOrganization : null"
      :full-width="true"
      :roundedLeftCorners="false"
      :loading="organizationLoading"
    />
  </div>
</template>

<script setup lang="ts">
import CustomSelect from './CustomSelect.vue'
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'
import { useUsersStore } from '@/store/users'
import { onMounted, ref, computed, watch } from 'vue'

const classificationArray = [
  { id: 1, name: 'virtualTenant', displayName: 'Tenant' },
  { id: 2, name: 'client', displayName: 'Client' },
  { id: 3, name: 'company', displayName: 'Company' },
]

const organizationLoading = ref(false)

const organizationsStore = useOrganizationsStore()
const authStore = useAuthStore()
const displayedOrganizations = ref(organizationsStore.currentOrganizationList)
const organizationTypeFilter = computed(
  () => organizationsStore.classificationFilter
)
const selectedClassification = computed(() => {
  return (
    classificationArray.find(
      (c) => c.name === organizationsStore.classificationFilter
    ) || classificationArray[0]
  )
})
const usersStore = useUsersStore()
// Initialize defaultOrganization with an empty object to avoid undefined errors
const defaultOrganization = ref({})

const placeholder = computed(() => {
  return `Select ${selectedClassification.value.displayName}`
})

// Emit the selected organization value
const emit = defineEmits(['selectValue'])
const handleSelectValue = (value) => {
  defaultOrganization.value = value
  emit('selectValue', value)
}

// Format organizations for display
const formattedOrganizations = computed(() => {
  return displayedOrganizations.value
    .filter(
      (org) =>
        organizationTypeFilter.value === 'virtualTenant' ||
        org.classification === organizationTypeFilter.value
    )
    .map((org) => ({
      ...org,
      formattedDisplay: `${org.displayName}${
        org.description && org.displayName !== org.description
          ? `: ${org.description}`
          : ''
      }`,
    }))
})

const handleOrganizationTypeChange = (value) => {
  organizationsStore.classificationFilter =
    value?.name || classificationArray[0].name
}

// Search organizations using organizationNameFilter
const searchOrganizations = async (searchTerm) => {
  organizationLoading.value = true
  await organizationsStore.fetchOrganizationsByTenantAndApp(
    authStore.getUserContextRoles,
    [authStore.getTenantId],
    null,
    null,
    searchTerm
  )

  displayedOrganizations.value = organizationsStore.currentOrganizationList.filter(
    (org) =>
      org.displayName.toLowerCase().includes(searchTerm?.toLowerCase()) ||
      org.description.toLowerCase().includes(searchTerm?.toLowerCase())
  )
  organizationLoading.value = false
}

onMounted(async () => {
  if (organizationsStore.currentOrganizationList.length === 0) {
    await searchOrganizations('')
  }
})

watch(
  () => usersStore.currentOrganizationId,
  async (newValue, oldValue) => {
    if (newValue && newValue !== oldValue) {
      let org : any = organizationsStore.getOrganizationById(newValue)

      if (!org || !org.displayName) {
        try {
          await organizationsStore.fetchOrganizationsById(newValue)
          org = organizationsStore.getCurrentOrganization
        } catch (error) {
          console.error('Error fetching organization details:', error)
        }
      }

      if (org && org.id === newValue) {
        defaultOrganization.value = {
          ...org,
          formattedDisplay: `${org.displayName}${
            org.description && org.displayName !== org.description
              ? `: ${org.description}`
              : ''
          }`,
        }
      }
    } else if (!newValue) {
      defaultOrganization.value = {}
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.select-with-filter {
  display: flex;
  gap: 2px;
  align-items: center;
  flex-direction: row;
  flex-wrap: nowrap;
}

.select-filter {
  flex: 8.75rem 0 0;
}
</style>
