<template>
  <ion-card>
    <ion-card-header>
      <h4>{{ $t('childOrganizations') }}</h4>
      <p class="ion-padding-bottom ion-text-sm subtitle">
        {{ $t('childOrganizationsTitle') }}
      </p>
    </ion-card-header>
    <ion-card-content class="ion-no-padding-top">
      <div v-if="loading" class="ion-padding ion-text-center">
        <ion-spinner></ion-spinner>
      </div>
      <div v-else-if="children.length === 0" class="ion-padding">
        <p>No child organizations found.</p>
      </div>
      <ion-list v-else>
        <ion-item
          v-for="child in children"
          :key="child.id"
          button
          @click="goToOrganization(child.id)"
          lines="full"
        >
          <ion-icon :icon="businessOutline" slot="start"></ion-icon>
          <ion-label>
            <h3>{{ child.displayName }}</h3>
            <p>{{ child.classification }}</p>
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

const props = defineProps<{
  organizationId: string
}>()

const router = useRouter()
const organizationsStore = useOrganizationsStore()

const loading = ref(true)
const children = ref<any[]>([])

const fetchChildren = async () => {
  loading.value = true
  try {
    const response = await organizationsStore.returnChildOrganizations([
      props.organizationId,
    ])
    if (response && response.length > 0 && response[0].children) {
      children.value = response[0].children
    } else {
      children.value = []
    }
  } catch (error) {
    console.error('Error fetching child organizations:', error)
    children.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchChildren()
})

watch(() => props.organizationId, () => {
  fetchChildren()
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
