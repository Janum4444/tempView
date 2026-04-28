<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>{{ $t('details') }}</ion-card-title>
      <p class="ion-padding-bottom ion-text-sm subtitle">
        {{ $t('detailsUneditable') }}
      </p>
    </ion-card-header>
    <ion-card-content class="ion-no-padding-top">
      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('displayName') }}:</h3>
          <p>{{ organizationStore.currentOrganization.displayName }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('classification') }}:</h3>
          <p>{{ organizationStore.currentOrganization.classification }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('description') }}:</h3>
          <p>{{ organizationStore.currentOrganization.description }}</p>
        </ion-label>
      </ion-item>
      <ion-item lines="full" v-if="organizationStore.currentOrganization.resourceId">
        <ion-label>
          <h3>{{ $t('resourceID') }}:</h3>
          <p>{{ organizationStore.currentOrganization.resourceId }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none" v-for="meta in metadataEntries" :key="meta.key">
        <ion-label>
          <h3>{{ formatMetadataKey(meta.key) }}:</h3>
          <p>{{ meta.value }}</p>
        </ion-label>
      </ion-item>
      <ion-item lines="none">
        <ion-label>
          <h3>{{ $t('active') }}:</h3>
          <p>{{ organizationStore.currentOrganization.active }}</p>
        </ion-label>
      </ion-item>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { IonCard, IonCardHeader, IonCardContent, IonItem, IonLabel, IonCardTitle } from '@ionic/vue'

import { useOrganizationsStore } from '@/store/organizations'
const organizationStore = useOrganizationsStore()

const metadataEntries = computed(() => {
  const metadata = organizationStore.currentOrganization?.metadata
  if (!metadata) {
    return []
  }

  if (Array.isArray(metadata)) {
    return metadata.filter((item) => item && typeof item.key === 'string')
  }

  return Object.entries(metadata).map(([key, value]) => ({ key, value }))
})

const formatMetadataKey = (key: string) => {
  if (typeof key !== 'string') {
    return ''
  }

  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .replace(/\bId\b/g, 'ID')
}
</script>

<style scoped>
.header-content {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

ion-icon {
  color: var(--ion-color-primary, #3880ff);
  font-size: 1.5rem;
  cursor: pointer;
  padding-top: 0.875rem;
}

.description-text {
  color: var(--ion-color-step-600, #666);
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
  --inner-padding-start: 0;
  --background: none;
  --border-width: 0rem 0rem 0.0625rem 0rem;
  --border-radius: none;
}

ion-card {
  padding: 1.625rem;
}

.subtitle {
  margin-top: 0.25rem;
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
}
</style>
