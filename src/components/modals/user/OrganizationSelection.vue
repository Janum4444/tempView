<template>
  <ion-card class="org-group-selector-card">
    <ion-card-header>
      <ion-card-title>{{ $t('organizations') }}</ion-card-title>
      <ion-card-subtitle>{{ t('groupOrgSelectHeaderMessage') }}</ion-card-subtitle>
    </ion-card-header>

    <ion-card-content>
      <div id="manage-role-assignments-content">
        <div class="select-options">
          <CustomSelect
            :selectArray="userGroups"
            keyField="id"
            valueField="id"
            display="name"
            :placeholderValue="t('selectGroups')"
            :searchable="true"
            :clearable="true"
            :full-width="true"
            @select-value="handleGroupSelect"
            :searchFunction="true"
            @searchFunction="(value) => refetchGroups(value)"
            :loading="isGroupsLoading"
            :resetValueOnSelect="true"
            v-if="userGroups.length > 0"
          />

          <CustomSelect
            :selectArray="organizations"
            keyField="id"
            valueField="id"
            display="name"
            :placeholderValue="t('selectOrganizations')"
            :searchable="true"
            :clearable="true"
            :full-width="true"
            @select-value="handleOrganizationSelect"
            :searchFunction="true"
            @searchFunction="(value) => refetchOrganizations(value)"
            :loading="isOrganizationsLoading"
            :resetValueOnSelect="true"
            v-if="organizations.length > 0"
          />
        </div>

        <div class="selected-items-container">
          <div v-if="userGroups.length > 0" class="selected-groups">
            <ion-list
              v-if="userCreationStore.getSelectedGroups(props.applicationId)?.length > 0"
            >
              <ion-item
                v-for="group in userCreationStore.getSelectedGroups(props.applicationId)"
                :key="group.id"
              >
                <ion-label>
                  {{ group.name }}
                </ion-label>
                <ion-icon
                  :icon="trashOutline"
                  @click="handleGroupUnselect(group)"
                  aria-label="Remove"
                  color="primary"
                />
              </ion-item>
            </ion-list>

            <div class="centered-text" v-else>
              <ion-text>
                {{ t('noGroupSelected') }}
              </ion-text>
            </div>
          </div>
          <hr v-if="organizations?.length > 0 && userGroups.length > 0" />
          <div v-if="organizations?.length > 0" class="selected-organizations">
            <ion-list
              v-if="
                userCreationStore.getSelectedOrganizations(props.applicationId)?.length >
                0
              "
            >
              <ion-item
                v-for="org in userCreationStore.getSelectedOrganizations(
                  props.applicationId
                )"
                :key="org.id"
              >
                <ion-button
                  slot="end"
                  color="primary"
                  fill="clear"
                  @click="handleOrganizationUnselect(org)"
                  aria-label="Remove"
                >
                  <ion-icon :icon="trashOutline" slot="icon-only" d />
                </ion-button>
                <ion-label>
                  <span
                    v-if="
                      org.classification !== 'tenant' &&
                      org.classification !== 'virtualTenant'
                    "
                  >
                    {{ org.classification }} -
                  </span>
                  {{ org.name || org.displayName }}
                  {{
                    (org.displayName != org.description && org.description) ??
                    `: ${org.description}`
                  }}
                </ion-label>
              </ion-item>
            </ion-list>

            <div class="centered-text" v-else>
              <ion-text>
                {{ t('noOrgSelected') }}
              </ion-text>
            </div>
          </div>
        </div>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import i18n from '@/locale/i18n'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { useGroupsStore } from '@/store/groups'
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { useApplicationStore } from '@/store/applications'
import { useUserCreationStore } from '@/store/userCreation'
import {
  IonCardHeader,
  IonCardSubtitle,
  IonCard,
  IonCardContent,
  IonButton,
  IonList,
  IonItem,
  IonIcon,
  IonLabel,
  IonText,
  IonCardTitle,
} from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
import { computed, defineEmits, onMounted, ref, watch } from 'vue'

const t = i18n.global.t
const props = defineProps({
  applicationId: {
    type: String,
    required: true,
  },
  preSelectedGroups: {
    type: Array as () => Array<{ id: string; name: string }>,
    default: () => [],
    required: false,
  },
  preSelectedOrganizations: {
    type: Array as () => Array<{ id: string; name: string }>,
    default: () => [],
    required: false,
  },
})
const orgStore = useOrganizationsStore()
const groupsStore = useGroupsStore()
const userCreationStore = useUserCreationStore()

const selectedOrganizations = ref<
  Array<{ id: string; name: string; displayName?: string }>
>(props.preSelectedOrganizations)
const selectedGroups = ref<Array<{ id: string; name: string; displayName?: string }>>(
  props.preSelectedGroups
)

const isOrganizationsLoading = ref(false)
const isGroupsLoading = ref(false)

const userGroups = computed(() => {
  return groupsStore.getUserAssignedGroups.map(({ id, name }) => ({
    id,
    name,
  }))
})

const organizations = computed(() => {
  return orgStore.getUserAssignedOrganizations.map(
    ({ id, displayName, description, classification }) => ({
      id,
      name:
        (classification === 'client' || classification === 'company'
          ? classification.charAt(0).toUpperCase() + classification.slice(1) + ' - '
          : '') +
        (displayName === description || !description
          ? displayName
          : displayName + ': ' + description),
    })
  )
})
const refetchOrganizations = async (searchTerm: string) => {
  isOrganizationsLoading.value = true
  if (props.applicationId) {
    const authStore = useAuthStore()
    const userTenantIds = authStore.getUserTenantAndVirtualTenantIds
    await orgStore.fetchOrganizationsByTenantAndApp(
      authStore.getUserContextRoles,
      userTenantIds,
      [props.applicationId],
      null,
      searchTerm
    )
  } else {
    await orgStore.fetchListUserAssignmentOrganizations(null, null, searchTerm)
  }
  isOrganizationsLoading.value = false
}
const refetchGroups = async (searchTerm: string) => {
  isGroupsLoading.value = true
  if (props.applicationId) {
    await groupsStore.fetchGroupsByApp(
      useAuthStore().getUserContextRoles,
      props.applicationId,
      searchTerm
    )
  } else {
    await groupsStore.fetchUserAssignmentsGroups(null, null, searchTerm)
  }
  isGroupsLoading.value = false
}

const emit = defineEmits<{
  (e: 'organizationSelect', payload: string): void
  (e: 'groupSelect', payload: string): void
  (e: 'organizationUnselect', payload: string): void
  (e: 'groupUnselect', payload: string): void
}>()

onMounted(async () => {
  useAppStore().setLoading(true)
  // clear groups and organizations
  groupsStore.clearGroups()
  orgStore.clearOrganizations()
  if (props.applicationId) {
    const authStore = useAuthStore()
    const userTenantIds = authStore.getUserTenantAndVirtualTenantIds
    await Promise.all([
      // TODO: for both of these user assignments, we need a new query that considers already chosen applications
      orgStore.fetchOrganizationsByTenantAndApp(
        authStore.getUserContextRoles,
        userTenantIds,
        [props.applicationId],
        null
      ),
      groupsStore.fetchGroupsByApp(authStore.getUserContextRoles, props.applicationId),
    ])
  } else {
    await Promise.all([
      orgStore.fetchListUserAssignmentOrganizations(null, null, null),
      groupsStore.fetchUserAssignmentsGroups(),
    ])
  }
  useAppStore().setLoading(false)
})

const handleOrganizationUnselect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  selectedOrganizations.value = selectedOrganizations.value.filter(
    (org) => org.id !== option.id
  )
  emit('organizationUnselect', option.id)
}

const handleGroupUnselect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  selectedGroups.value = selectedGroups.value.filter((group) => group.id !== option.id)
  emit('groupUnselect', option.id)
}

const handleOrganizationSelect = (option: { id: string; name: string }) => {
  // return if empty object
  if (!option || !option.id) return
  selectedOrganizations.value = [
    ...selectedOrganizations.value.filter((org) => org.id !== option.id),
    { id: option.id, name: option.name },
  ]
  emit('organizationSelect', option.id)
}

const handleGroupSelect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  selectedGroups.value = [
    ...selectedGroups.value.filter((group) => group.id !== option.id),
    { id: option.id, name: option.name },
  ]
  emit('groupSelect', option.id)
}
// watch applicationId prop if changed clear groups and organizations
watch(
  () => props.applicationId,
  () => {
    selectedGroups.value = []
    selectedOrganizations.value = []
    groupsStore.clearGroups()
    orgStore.clearOrganizations()
    refetchGroups('')
    refetchOrganizations('')
  }
)
watch(
  () => props.preSelectedGroups,
  (newVal) => {
    selectedGroups.value = [...newVal] // Ensure a new reference is created
  },
  { immediate: true }
)
watch(
  () => props.preSelectedOrganizations,
  (newVal) => {
    selectedOrganizations.value = [...newVal] // Ensure a new reference is created
  },
  { immediate: true }
)

defineExpose({
  organizations,
  userGroups,
  selectedGroups,
  selectedOrganizations,
  handleGroupSelect,
  handleOrganizationSelect,
  handleGroupUnselect,
  handleOrganizationUnselect,
})
</script>

<style scoped>
#manage-role-assignments-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.select-options {
  display: flex;
  flex-direction: row;
  width: 100%;
  gap: 1rem;
}

.org-group-selector-footer {
  display: flex;
  justify-content: space-between;
  width: 100%;
  gap: 1rem;
  padding: 1rem;
}

.selected-items-container {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding: 1rem 2rem;
  border-radius: 4px;
  border: 1px solid #006c93;
  background: #fff;
}
.selected-items-container > div {
  flex: 0 1 auto;
  width: 50%;
}
/* if > div has no sibling divs then width: 100% */
.selected-items-container > div:only-child {
  width: 100%;
}

.selected-items-container > div ion-list {
  width: 100%;
  min-height: 20rem;
  overflow-y: auto;
}
.selected-items-container > div ion-item {
  --background: transparent;
  --border-width: 0px 0px 1px 0px;
  --border-radius: 0;
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0rem;
  --padding-bottom: 0rem;
  --height: auto;
  margin-bottom: 0;
  font-size: 1rem;
  line-height: 1rem;
  --border-color: #dddddd;
  --border-style: solid;
}
.selected-items-container > div ion-item ion-button {
  --color: var(--ion-color-primary);
  margin: 0;
}
.selected-items-container > div.selected-groups {
  border-right: 1px solid #757575;
  margin-right: 1rem;
}
ion-card-subtitle {
  color: black;
  line-height: 19px;
  padding-bottom: 2rem;
}

.centered-text {
  height: 100%;
  width: 100%;
  display: flex;
  text-align: center;
  justify-content: center;
  align-items: center;

  & > ion-text {
    width: 75%;
    font-size: 16px;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

.org-group-selector-card {
  overflow: visible;
  min-height: 500px;
}
</style>
