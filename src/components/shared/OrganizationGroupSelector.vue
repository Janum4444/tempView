<template>
  <ion-card class="org-group-selector-card">
    <ion-card-header>
      <ion-card-title>{{ $t('organizations') }}</ion-card-title>
      <ion-card-subtitle>{{ t('groupOrgSelectHeaderMessage') }}</ion-card-subtitle>
    </ion-card-header>

    <ion-card-content>
      <InfoAlert
        v-if="
          (userCreationStore.getApplicationCurrentStep(props.applicationId) === 0 ||
            userCreationStore.getApplicationCurrentStep(props.applicationId) ===
              undefined) &&
          classificationLevelsText
        "
        :message="
          t('availableClassificationLevels', {
            levels: classificationLevelsText,
          })
        "
        :icon="informationCircleOutline"
      />
      <div id="manage-role-assignments-content">
        <div class="select-options">
          <CustomSelect
            :selectArray="props.applicationId ? applicationGroups : userGroups"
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
          />

          <CustomSelect
            :selectArray="props.applicationId ? visibleOrgs : organizations"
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
          />
        </div>

        <div class="selected-items-container">
          <div class="selected-groups show-divider">
            <ion-list v-if="selectedGroups.length > 0">
              <ion-item v-for="group in selectedGroups" :key="group.id">
                <ion-label>
                  {{ group.name }}
                </ion-label>
                <ion-icon
                  :icon="trashOutline"
                  slot="end"
                  color="primary"
                  @click="handleGroupUnselect(group)"
                  aria-label="Remove"
                />
              </ion-item>
            </ion-list>

            <div class="centered-text" v-else>
              <ion-text>
                {{ t('noGroupSelected') }}
              </ion-text>
            </div>
          </div>
          <div class="selected-organizations show-divider">
            <ion-list v-if="selectedOrganizations.length > 0">
              <ion-item v-for="org in selectedOrganizations" :key="org.id">
                <ion-label>
                  <span
                    v-if="
                      org.classification !== 'tenant' &&
                      org.classification !== 'virtualTenant'
                    "
                  >
                    {{ org.classification }} -
                  </span>
                  {{
                    org.displayName
                      ? org.displayName === org.description || !org.description
                        ? org.displayName
                        : org.displayName + ': ' + org.description
                      : org.name
                  }}
                </ion-label>
                <ion-icon
                  :icon="trashOutline"
                  slot="end"
                  color="primary"
                  @click="handleOrganizationUnselect(org)"
                  aria-label="Remove"
                />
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
import CustomSelect from './CustomSelect.vue'
import { useGroupsStore } from '@/store/groups'
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { useApplicationStore } from '@/store/applications'
import { useUserCreationStore } from '@/store/userCreation'
import { getApplicationConfig } from '@/common/Applications'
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
import InfoAlert from '@/components/shared/InfoAlert.vue'
import { informationCircleOutline } from 'ionicons/icons'

const t = i18n.global.t

const orgStore = useOrganizationsStore()
const groupsStore = useGroupsStore()
const applicationOrgs = ref([])
const applicationGroups = ref([])
const onloadGroups = ref(false)
const onloadOrgs = ref(false)
const applicationsStore = useApplicationStore()
const userCreationStore = useUserCreationStore()

const visibleOrgs = computed(() => {
  return (applicationOrgs.value || [])
    .map(({ id, displayName, description, classification }) => ({
      id,
      name:
        (classification === 'client' || classification === 'company'
          ? classification.charAt(0).toUpperCase() + classification.slice(1) + ' - '
          : '') +
        (displayName === description || !description
          ? displayName
          : displayName + ': ' + description),
    }))
    .sort((a, b) => {
      if (a.name < b.name) return -1
      if (a.name > b.name) return 1
      return 0
    })
})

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
const fetchOrganizations = async (searchTerm: string = '') => {
  isOrganizationsLoading.value = true
  const authStore = useAuthStore()
  const userTenantIds = authStore.getUserTenantAndVirtualTenantIds

  if (props.applicationId) {
    applicationOrgs.value = await orgStore.fetchOrganizationsByTenantAndApp(
      authStore.getUserContextRoles,
      userTenantIds,
      [props.applicationId],
      props.classificationFilter,
      searchTerm
    )
  } else {
    await orgStore.fetchListUserAssignmentOrganizations(null, null, searchTerm)
  }

  isOrganizationsLoading.value = false
}
const fetchGroups = async (searchTerm: string = '') => {
  isGroupsLoading.value = true

  if (props.applicationId) {
    applicationGroups.value = await groupsStore.fetchGroupsByApp(
      useAuthStore().getUserContextRoles,
      props.applicationId,
      searchTerm
    )
  } else {
    await groupsStore.fetchUserAssignmentsGroups(null, null, searchTerm)
  }

  isGroupsLoading.value = false
}

const refetchOrganizations = async (searchTerm: string) => {
  await fetchOrganizations(searchTerm)
}
const refetchGroups = async (searchTerm: string) => {
  await fetchGroups(searchTerm)
}
const props = defineProps({
  applicationId: {
    type: String,
    required: true,
  },
  selectedGroups: {
    type: Array as () => Array<{ id: string; name: string }>,
    default: () => [],
    required: false,
  },
  selectedOrganizations: {
    type: Array as () => Array<{
      id: string
      name: string
      displayName: string
      classification: string
      description: string
    }>,
    default: () => [],
    required: false,
  },
  classificationFilter: {
    type: Array as () => string[],
    default: () => [],
    required: false,
  },
})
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

  onloadGroups.value =
    applicationGroups.value.length > 0 || groupsStore.getUserAssignedGroups.length > 0
  onloadOrgs.value =
    applicationOrgs.value.length > 0 || orgStore.getUserAssignedOrganizations.length > 0

  useAppStore().setLoading(false)
})

const handleOrganizationUnselect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  emit('organizationUnselect', option.id)
}

const handleGroupUnselect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  emit('groupUnselect', option.id)
}

const handleOrganizationSelect = (option: { id: string; name: string }) => {
  // return if empty object
  if (!option || !option.id) return
  emit('organizationSelect', option.id)
}

const handleGroupSelect = (option: { id: string; name: string }) => {
  if (!option || !option.id) return
  emit('groupSelect', option.id)
}

const classificationLevelsText = computed(() => {
  const applicationClientId = applicationsStore.getApplicationById(
    props.applicationId
  )?.clientId
  const config = getApplicationConfig(applicationClientId)
  if (!config || !config.classificationFilter) return ''

  return config.classificationFilter
    .map((level) => {
      if (level === 'virtualTenant') return t('virtualTenants')
      return t(level) || level
    })
    .join(', ')
})

// watch applicationId prop if changed clear groups and organizations
watch(
  () => props.applicationId,
  (newVal) => {
    groupsStore.clearGroups()
    orgStore.clearOrganizations()
    refetchGroups('')
    refetchOrganizations('')
  },
  {
    immediate : true
  }
)
watch(
  () => props.classificationFilter,
  (newVal) => {
    refetchOrganizations('')
  },
  {
    immediate : true
  }
)

defineExpose({
  organizations,
  userGroups,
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
  gap: 1rem;
  min-height: 220px;
  padding: 1rem 0 1rem 2rem;
  max-height: 320px;
  border-radius: 4px;
  border: 1px solid #006c93;
  background: #fff;
  overflow: hidden;
}

.selected-items-container > div {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.selected-items-container > div ion-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 12px;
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
  --inner-padding-end: 0;
}

.selected-items-container > div ion-item ion-icon {
  --color: var(--ion-color-primary);
  font-size: 1.25rem;
}

.selected-items-container > div.selected-groups.show-divider {
  padding-right: 1rem;
}

.selected-items-container > div.selected-organizations.show-divider {
  border-left: 1px solid #bababa;
  padding-left: 1rem;
}


ion-card-subtitle {
  color: black;
  line-height: 19px;
  padding-bottom: 0.4rem;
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
