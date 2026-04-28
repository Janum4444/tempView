<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>
        {{ $t('activeDevices') || 'Active Devices' }}
      </ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <div v-if="loading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
      </div>
      <div v-else-if="!usersStore.currentUserSessions || usersStore.currentUserSessions.length === 0" class="no-devices">
        <ion-icon :icon="phonePortraitOutline" class="no-devices-icon"></ion-icon>
        <p>{{ $t('noActiveSessions') || 'No active sessions found' }}</p>
      </div>
      <div v-else class="device-list">
        <template v-for="session in usersStore.currentUserSessions" :key="session.id">
          <div v-if="session" class="device-item">
            <div class="device-item-content">
               <div class="device-details">
                <div class="device-ip">IP: {{ session.ipAddress }}</div>
                <div class="device-user-agent" :title="session.userAgent">
                  {{ session.userAgent }}
                </div>
              </div>
            </div>
             <div v-if="vendorFlags.isFeatureEnabled(UserFeatureFlags.RevokeSession)" class="device-action">
              <ion-button fill="clear" class="revoke-btn">
                {{ $t('revoke') || 'Revoke' }}
              </ion-button>
            </div>
          </div>
        </template>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonIcon,
  IonButton,
  IonSpinner,
} from '@ionic/vue'
import { ref, onMounted, watch } from 'vue'
import {
  phonePortraitOutline,
} from 'ionicons/icons'
import { useUsersStore } from '@/store/users'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { UserFeatureFlags } from '@/common/FeatureFlags'


const props = defineProps<{
  userId?: string
}>()

const usersStore = useUsersStore()
const vendorFlags = useVendorFeatureFlags()
const loading = ref(false)

const fetchSessions = async () => {
  const userId = props.userId || usersStore.currentUser?.id
  if (!userId) return

  loading.value = true
  await usersStore.fetchUserSessions(userId)
  loading.value = false
}

onMounted(() => {
  fetchSessions()
})

watch(
  () => usersStore.currentUser?.id,
  (newId) => {
    if (newId) fetchSessions()
  }
)
</script>

<style scoped>
ion-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

ion-card-header {
  padding-bottom: 0.5rem;
}

ion-card-title {
  font-size: 1.5rem;
  font-weight: 400;
}

ion-card-content {
  flex: 1;
  padding: 0;
  position: relative;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
}

.no-devices {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: var(--ion-color-medium);
}

.no-devices-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.device-list {
  display: flex;
  flex-direction: column;
}

.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid var(--ion-color-light-shade);
}

.device-item-content {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.device-icon-wrapper {
  padding-top: 0.25rem;
}

.device-icon {
  font-size: 1.75rem;
  color: var(--ion-color-dark);
}

.device-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.device-name {
  font-weight: 700;
  font-size: 1rem;
  color: var(--ion-color-dark);
}

.device-meta {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
}

.device-last-active {
  font-size: 0.9rem;
  color: var(--ion-color-primary); 
  font-weight: 500;
}

.revoke-btn {
  --color: #c05d52; 
  font-weight: 600;
  font-size: 0.9rem;
  --padding-start: 1rem;
  --padding-end: 0;
}
</style>
