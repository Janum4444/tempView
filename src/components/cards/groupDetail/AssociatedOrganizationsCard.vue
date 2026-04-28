<template>
  <ion-card>
    <ion-card-header>
      <h4>{{ $t('associatedOrganizations') }}</h4>
      <p class="ion-padding-bottom ion-text-sm subtitle">
        {{ $t('organizationsGroup') }}
      </p>
    </ion-card-header>
    <ion-card-content class="ion-no-padding-top">
      <div v-if="loading" class="ion-padding ion-text-center">
        <ion-spinner></ion-spinner>
      </div>
      <div v-else-if="groupsStore.groupOrganizations.length === 0" class="ion-padding">
        <p>{{ $t('organizationsFound') }}</p>
      </div>
      <ion-list v-else>
        <ion-item
          v-for="org in groupsStore.groupOrganizations"
          :key="org.id"
          button
          @click="goToOrganization(org.id)"
          lines="full"
        >
          <ion-icon :icon="businessOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>{{ org.displayName }}</h3>
            <p>{{ org.classification }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonSpinner
} from '@ionic/vue'
import { businessOutline } from 'ionicons/icons'
import { useGroupsStore } from '@/store/groups'

const props = defineProps<{
  groupId: string
}>()

const router = useRouter()
const groupsStore = useGroupsStore()

const loading = ref(true)

const fetchOrganizations = async () => {
  loading.value = true
  try {
    await groupsStore.fetchGroupOrganizations(props.groupId)
  } catch (error) {
    console.error('Error fetching group organizations:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (props.groupId) {
    fetchOrganizations()
  }
})

watch(() => props.groupId, (newId) => {
  if (newId) {
    fetchOrganizations()
  }
})

const goToOrganization = (id: string) => {
  router.push({ name: 'OrganizationDetail', params: { id } })
}
</script>

<style scoped>
.subtitle {
  margin-top: 0;
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
}
h4 {
  font-weight: 400;
  font-size: 1.25rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
  margin-top: 0;
  margin-bottom: 0.5rem;
}
ion-item h3 {
  font-weight: 600;
  color: var(--ion-color-step-700, #4d4d4d);
  margin-top: 0;
  margin-bottom: 0.25rem;
}
ion-item p {
  color: var(--ion-color-step-900, #1a1a1a);
  margin-top: 0;
  margin-bottom: 0;
}
ion-item {
  --padding-start: 0;
  --inner-padding-end: 0;
}
</style>
