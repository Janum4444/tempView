<template>
  <ion-card>
    <ion-card-header>
      <div class="header-content">
        <div>
          <h4>{{ t('applicationBasicDetails.title') }}</h4>
          <p class="ion-padding-bottom ion-text-sm subtitle">
            {{ t('applicationBasicDetails.subTitle') }}
          </p>
        </div>
        <ion-icon :icon="createOutline"></ion-icon>
      </div>
    </ion-card-header>
    <ion-card-content class="ion-no-padding-top">
      <ion-item lines="full">
        <ion-label>
          <h3>{{ t('applicationBasicDetails.name') }}</h3>
          <p>{{ name }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ t('applicationBasicDetails.displayName') }}</h3>
          <p>{{ displayName }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ t('applicationBasicDetails.description') }}</h3>
          <p>{{ description }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="none">
        <ion-label>
          <h3>{{ t('applicationBasicDetails.applicationID') }}</h3>
          <p>{{ applicationId }}</p>
        </ion-label>
      </ion-item>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import {
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonIcon,
  IonItem,
  IonLabel,
} from '@ionic/vue'
import { createOutline } from 'ionicons/icons'
import { defineProps } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

// Define the props that this component will receive
const props = defineProps({
  name: {
    type: String,
    default: '[Name]',
  },
  displayName: {
    type: String,
    default: '[DisplayName]',
  },
  description: {
    type: String,
    default: '[Description]',
  },
  applicationId: {
    type: String,
    default: '[ApplicationID]',
  },
})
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
