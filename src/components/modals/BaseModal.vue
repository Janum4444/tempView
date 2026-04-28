<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title class="modal-title">
          {{ title }}
        </ion-title>
        <ion-icon
          :icon="closeOutline"
          @click="handleClose"
          class="close-btn"
          role="button"
          slot="end"
        ></ion-icon>
      </ion-toolbar>
    </ion-header>

    <ion-content class="modal-content">
      <slot name="content"></slot>
    </ion-content>

    <ion-footer v-if="$slots.footer">
      <ion-toolbar>
        <div class="modal-footer-wrapper">
          <slot name="footer"></slot>
        </div>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonIcon,
  IonContent,
  IonFooter,
  modalController,
  alertController,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  confirmClose: {
    type: Boolean,
    default: false,
  },
  closeConfirmHeader: {
    type: String,
    default: 'Are You Sure?',
  },
  closeConfirmMessage: {
    type: String,
    default: 'Closing this modal will result in the loss of all unsaved data.',
  },
  closeConfirmCancelText: {
    type: String,
    default: 'No, take me back',
  },
  closeConfirmOkText: {
    type: String,
    default: 'Yes',
  },
})

const emit = defineEmits(['close'])

const handleClose = async () => {
  if (props.confirmClose) {
    const alert = await alertController.create({
      header: props.closeConfirmHeader,
      message: props.closeConfirmMessage,
      buttons: [
        {
          text: props.closeConfirmCancelText,
          role: 'cancel',
        },
        {
          text: props.closeConfirmOkText,
          role: 'confirm',
          handler: () => {
            emit('close')
            modalController.dismiss()
          },
        },
      ],
    })
    await alert.present()
  } else {
    emit('close')
    modalController.dismiss()
  }
}
</script>

<style scoped>
/* Page Structure */
ion-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* Header Styles */
ion-header ion-toolbar {
  padding: 0 !important;
  --padding-top: 2rem !important;
  --padding-bottom: 2rem !important;
  --padding-start: 2rem !important;
  --padding-end: 2rem !important;
  --min-height: 56px !important;
  box-shadow: 0px 2px 2px 0px #0000001c;
  --background: white;

  .modal-title {
    font-family: Poppins;
    font-size: 1.5rem;
    font-weight: 500;
    line-height: 2rem;
    letter-spacing: 0;
    padding: 0;
  }

  .close-btn {
    font-size: 1.5rem;
    cursor: pointer;
  }
}

/* Content Styles */
.modal-content {
  --padding-top: 2rem;
  --padding-bottom: 2rem;
  --padding-start: 2rem;
  --padding-end: 2rem;
}

/* Footer Styles */
ion-footer {
  position: sticky;
  bottom: 0;
  z-index: 10;

  ion-toolbar {
    padding: 0;
    --background: #ffffff;
    box-shadow: 0px 0px 4px 0px #00000040;

    border-top: 0.0625rem solid var(--border-color);
    padding: 2rem !important;

    .modal-footer-wrapper {
      width: 100%;
    }
  }
}

/* Responsive */
@media (max-width: 768px) {
  .modal-footer-wrapper {
    padding: 0.75rem;
  }
}
</style>
