<template>
  <ion-card>
    <ion-card-header>
      <div class="header-content">
        <div>
          <h4>{{ $t('details') }}</h4>
          <p class="ion-padding-bottom ion-text-sm subtitle">
            {{ $t('detailsUneditable') }}
          </p>
        </div>
        <ion-icon :icon="createOutline" @click="editModalOpen"></ion-icon>
      </div>
    </ion-card-header>
    <ion-card-content>
      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('tenantId') }}</h3>
          <p>{{ tenantStore.currentTenant.id }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('tenantName') }}</h3>
          <p>{{ tenantStore.currentTenant.name }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('displayName') }}:</h3>
          <p>{{ tenantStore.currentTenant.displayName }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('emailSenderAddress') }}</h3>
          <p>{{ tenantStore.currentTenant.emailSenderAddress }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('subDomain') }}</h3>
          <p>
            {{ tenantStore.currentTenant.subDomain || '' }}
          </p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('subDomain') }}:</h3>
          <p>
            {{ tenantStore.currentTenant.subDomain || '' }}
          </p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('cognitoUserPoolReadOnly') }}:</h3>
          <p>{{ tenantStore.currentTenant.cognitoUserpoolId }}</p>
        </ion-label>
      </ion-item>

      <ion-item lines="full">
        <ion-label>
          <h3>{{ $t('logo') }}:</h3>
          <p>{{ tenantStore.currentTenant.logoUrl }}</p>
        </ion-label>
      </ion-item>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonIcon,
  IonItem,
  IonLabel,
  modalController,
} from '@ionic/vue'
import { createOutline } from 'ionicons/icons'

import { useTenantsStore } from '@/store/tenants'
import EditTenantModal from '@/components/modals/tenant/EditTenantModal.vue'
const tenantStore = useTenantsStore()
const editModalOpen = async () => {
  const modal = await modalController.create({
    component: EditTenantModal,
    cssClass: 'xlarge',
    showBackdrop: true,
    componentProps: {
      close: () => modal.dismiss(),
    },
  })
  modal.present()
  modal.onDidDismiss().then(async () => {})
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
