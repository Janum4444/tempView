<template>
  <ion-card>
    <ion-card-header class="ion-padding-bottom">
      <div class="callback-header">
        <div>
          <h4>{{ t('callBacks.title') }}</h4>
        </div>
        <ion-button @click="createNewCallback">{{
          t('callBacks.createNewCallback')
        }}</ion-button>
      </div>
      <p class="ion-text-sm subtitle">{{ t('callBacks.subTitle') }}</p>
    </ion-card-header>

    <ion-card-content>
      <div v-if="props.callbackUrls.length > 0">
        <ion-item v-for="(urlObject) in props.callbackUrls" :key="urlObject.id">
          <ion-label class="callback-item-label">{{ urlObject?.value }}</ion-label>
          <div class="action-icons">
            <ion-icon
              :icon="createOutline"
              @click="editCallback(urlObject)"
              class="edit-icon"
            ></ion-icon>
            <ion-icon
              :icon="trashOutline"
              @click="deleteCallback(urlObject.id)"
              class="delete-icon"
            ></ion-icon>
          </div>
        </ion-item>
      </div>
      <div v-else class="callback-empty-state">
        {{ t('callBacks.nocallbackMessage') }}
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { PropType } from 'vue'
import {
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonButton,
  IonItem,
  IonLabel,
  IonIcon,
  modalController,
  alertController,
} from '@ionic/vue'
import { trashOutline, createOutline } from 'ionicons/icons'
import { useI18n } from 'vue-i18n'
import CallbackUrlsModal from '../modals/application/CallbackUrlsModal.vue'
import { CallbackUrls, useApplicationStore } from '@/store/applications'
import EditCallbackUrlModal from '../modals/application/EditCallbackUrlModal.vue'
const { t } = useI18n()

const appStore = useApplicationStore();

const props = defineProps({
  callbackUrls: {
    type: Array as PropType<CallbackUrls[]>,
    required: false,
    default: () => [],
  },
  applicationId: {
    type: String,
    required: true,
  },
})

const createNewCallback = async () => {
  // Open a modal or prompt to add a new callback URL

  const modal = await modalController.create({
    component: CallbackUrlsModal,
    componentProps: {
      applicationId: props.applicationId,
      existingUrls: props.callbackUrls,
    },
  });
  await modal.present();
}

const editCallback = async (urlObject) => {
  const modal = await modalController.create({
    component: EditCallbackUrlModal,
    componentProps: {
      applicationId: props.applicationId,
      existingUrl: urlObject,
      callbackUrls: props.callbackUrls,
    },
  });
  await modal.present();
}

const deleteCallback = async (id: string) => {
  await alertController.create({
    header: t('deleteCallbackHeader'),
    message: t('deleteCallbackUrlMsg'),
    buttons: [
      {
        text: t('cancel'),
        role: 'cancel',
      },
      {
        text: t('delete'),
        role: 'destructive',
        handler: async () => {
          await performDelete(id);
        },
      },
    ],
  }).then(alert => alert.present());
}

const performDelete = async (id: string) => {
    const updatedUrls = [...props.callbackUrls];
    const index = updatedUrls?.findIndex((obj) => obj.id === id);
    updatedUrls.splice(index, 1);
    await appStore.createCallbackUrl(props.applicationId, updatedUrls);
    await appStore.getApplicationDetails(props.applicationId);
}
</script>

<style scoped>
.callback-url-description {
  font-size: 0.875rem;
  color: var(--ion-color-medium-shade, #4b5563);
  margin-bottom: 1rem;
  display: block;
}

.callback-item-label {
  flex-grow: 1;
  color: var(--ion-color-dark, #374151);
  font-weight: 500;
}

.delete-icon {
  color: #006c93;
  font-size: 1.25rem;
  cursor: pointer;
  transition: color 0.2s ease-in-out;
}

.delete-icon:hover {
  color: #006c93;
}


.action-icons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.edit-icon {
  color: #006c93;
  font-size: 1.25rem;
  cursor: pointer;
  transition: color 0.2s ease-in-out;
}

.edit-icon:hover {
  color: #004d6a;
}

.callback-empty-state {
  text-align: center;
  color: var(--ion-color-medium, #6b7280);
  padding-top: 1rem;
  padding-bottom: 1rem;
}

.callback-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.subtitle {
  margin-top: 0.25rem;
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
  margin-top: 0.375rem;
}

h4 {
  font-weight: 400;
  font-size: 1.25rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
  margin-top: 0.25rem;
  margin-bottom: 0px;
}
</style>
