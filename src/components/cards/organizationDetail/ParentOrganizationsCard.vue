<template>
  <ion-card>
    <ion-card-header>
      <h4>Parent Organizations</h4>
      <p class="ion-padding-bottom ion-text-sm subtitle">
        Organizations this reports to
      </p>
    </ion-card-header>
    <ion-card-content class="ion-no-padding-top">
      <div v-if="loading" class="ion-padding ion-text-center">
        <ion-spinner></ion-spinner>
      </div>
      <div v-else-if="parents.length === 0" class="ion-padding">
        <p>No parent organizations found.</p>
      </div>
      <ion-list v-else>
        <ion-item
          v-for="parent in parents"
          :key="parent.id"
          button
          @click="goToOrganization(parent.id)"
          lines="full"
        >
          <ion-icon :icon="businessOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>{{ parent.displayName }}</h3>
            <p>{{ parent.classification }}</p>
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
import { useOrganizationsStore } from '@/store/organizations'
import { useAuthStore } from '@/store/auth'

const props = defineProps<{
  organizationId: string
}>()

const router = useRouter()
const organizationsStore = useOrganizationsStore()
const authStore = useAuthStore()

const loading = ref(true)
const parents = ref<any[]>([])

const fetchParents = async () => {
  loading.value = true
  try {
    const userContextRoles = authStore.getUserContextRoles
    const tree = await organizationsStore.getOrganizationParentTree(
      userContextRoles,
      props.organizationId
    )
    if (tree && tree.length > 0) {
      parents.value = tree.filter(org => org.id !== props.organizationId)
    } else {
      parents.value = []
    }
  } catch (error) {
    console.error('Error fetching parent organizations:', error)
    parents.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchParents()
})

watch(() => props.organizationId, () => {
  fetchParents()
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
  --inner-padding-end: 0;
}
</style>
