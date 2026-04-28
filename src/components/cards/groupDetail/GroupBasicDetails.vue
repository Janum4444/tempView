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
          <p>{{ group?.name }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('classification') }}:</h3>
          <p>{{ group?.classification }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('description') }}:</h3>
          <p>{{ group?.description || 'No description provided.' }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('active') }}:</h3>
          <p>{{ group?.active }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('createdAt') }}:</h3>
          <p>{{ group?.createdAt ? new Date(group.createdAt).toLocaleDateString() : 'N/A' }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-label>
          <h3>{{ $t('updatedAt') }}:</h3>
          <p>{{ group?.updatedAt ? new Date(group.updatedAt).toLocaleDateString() : 'N/A' }}</p>
        </ion-label>
      </ion-item>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import { Group } from '@/common/types'
import { IonCard, IonItem, IonLabel, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/vue'
import { defineProps, PropType } from 'vue'

defineProps({
  group: {
    type: Object as PropType<Group | null>,
    required: true
  }
})
</script>

<style scoped>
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
  margin: 0;
}

.subtitle {
  margin-top: 0.25rem;
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
}
</style>
