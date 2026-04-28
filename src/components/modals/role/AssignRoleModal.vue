<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <div class="modal-header-flex">
          <ion-title class="modal-title">{{ $t('assignRole') }}</ion-title>
          <ion-button class="close-btn" fill="clear" @click="closeModal">
            <ion-icon data-test="close-icon" :icon="closeOutline"></ion-icon>
          </ion-button>
        </div>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="modal-content">
        <div class="details-card">
          <h2 class="card-title">{{ $t('assignUsers') }}</h2>
          <p class="card-subtitle">
            {{ $t('assignUsersDescription') }}
          </p>
          <UserSelect
            :placeholder="$t('selectUsersPlaceholder')"
            :users="users"
            @selection-changed="handleSelectionChange"
          />
          <UserSelectTable :users="selectedUsersList" />
        </div>
      </div>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <div class="modal-buttons">
          <div class="modal-buttons-left">
            <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }}</ion-button>
          </div>
          <div class="modal-buttons-right">
            <ion-button
              data-test="save-button"
              @click="save"
              class="lowercase-btn my-custom-button long-width-btn"
              :disabled="!hasSelectedUsers"
              >{{ $t('save') }}</ion-button
            >
          </div>
        </div>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { IonHeader, IonTitle } from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'

import { computed, ref } from 'vue'
import {
  IonPage,
  IonToolbar,
  IonContent,
  IonButton,
  IonFooter,
  IonIcon,
} from '@ionic/vue'
import { useI18n } from 'vue-i18n'
import { defineEmits } from 'vue'
import UserSelect from '../../shared/UserSelect.vue'
import UserSelectTable from '../../tables/UserSelectTable.vue'
import { useRolesStore } from '@/store/roles'
import { modalController } from '@ionic/vue'
import { useUsersStore } from '@/store/users'
import { useAuthStore } from '@/store/auth'
import { onMounted } from 'vue'
const { t } = useI18n()
const emit = defineEmits(['close'])
const usersStore = useUsersStore()
const authStore = useAuthStore()
interface User {
  id: number
  firstName: string
  lastName: string
  username: string
  email: string
  mobileNumber: string
}
const users = computed(() => usersStore.users)

const roleStore = useRolesStore()

const selectedUsersList = ref<User[]>([])

const hasSelectedUsers = computed(() => selectedUsersList.value.length > 0)
function handleSelectionChange(newUsers: any) {

  selectedUsersList.value = newUsers
}

async function closeModal() {
  emit('close')
  await modalController.dismiss()
}

function save() {
  if (hasSelectedUsers.value) {


    const roleId = '123' // Replace this with dynamic role ID if needed

    selectedUsersList.value.forEach((user) => {
      roleStore.assignUserRole(roleId, user)
    })
  } else {
    console.warn('No users selected to save.')
  }
}

onMounted(async () => {
  const fetchUsersInput = {
    userContextRoleIds: authStore.getUserContextRoles || [],
    organizationIdFilter: authStore.getCurrentOrganization?.id || null,
    usernameFilter: null,
    limit: 100,
    offset: 0,
    sortBy: usersStore.sortField || null,
    orderBy: usersStore.sortOrder || null,
  }
  await usersStore.fetchUsers(fetchUsersInput)
  const users = usersStore.users
  // users.value = users
})
</script>

<style scoped>
.modal-header-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  background: #fcfcf5;
  padding: 0 1rem;
  min-height: 2rem;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  margin-left: auto;
}

.details-card {
  background-color: #fff;
  border: 0.0625rem solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.05);
  height: 62vh;
}

.card-title {
  font-size: 1.1rem;
  margin: 0 0 0.25rem 0;
  color: #1a1a1a;
}

.card-subtitle {
  font-size: 0.875rem;
  color: #555;
  margin-top: 0.25rem;
}

.modal-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  width: 100%;
  gap: 0.5rem;
}

.modal-buttons-left,
.modal-buttons-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.lowercase-btn {
  text-transform: capitalize;
}

.my-custom-button {
  --background: #006c93;
}

ion-content {
  --background: #f9f9f9;
}

ion-button {
  --font-size: 0.8125rem;
  height: 2.125rem;
  --padding-top: 0.25rem;
  --padding-bottom: 0.25rem;
  --padding-start: 0.75rem;
  --padding-end: 0.75rem;
  --border-radius: 0.25rem;
}
</style>
