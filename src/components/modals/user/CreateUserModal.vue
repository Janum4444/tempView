<template>
  <ion-header>
    <ion-toolbar>
      <div class="modal-header-flex">
        <ion-title class="modal-title">{{ $t('createUser') }}</ion-title>
      </div>
      <ion-icon
        :icon="closeOutline"
        @click="closeModal"
        class="close-btn"
        role="button"
        slot="end"
      ></ion-icon>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding split-modal-content">
    <BasicProfileStep
      @sectionComplete="(value) => sectionComplete(value.section, value.status)"
    />
  </ion-content>
  <!-- Modal Footer -->
  <ion-footer>
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }} </ion-button>
        </div>
        <div class="modal-buttons-right">
          <ion-button
            color="primary"
            @click="saveData"
            :disabled="!stepReadyForNext"
            data-testid="save-button"
          >
            {{ $t('next') }}
          </ion-button>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script lang="ts">
import {
  IonToolbar,
  IonContent,
  IonButton,
  IonIcon,
  IonFooter,
  IonGrid,
  IonRow,
  IonCol,
  alertController,
  IonHeader,
  IonTitle,
} from '@ionic/vue'
import { createOutline, informationCircleOutline, closeOutline } from 'ionicons/icons'

import { modalController } from '@ionic/vue'
import { useUserCreationStore } from '@/store/userCreation'
import { mapStores } from 'pinia'
import BasicProfileStep from './BasicProfileStep.vue'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import UserSetupModal from './UserSetupModal.vue'
export default {
  name: 'CreateUserModal',
  components: {
    IonButton,
    IonIcon,
    BasicProfileStep,
    IonContent,
    IonFooter,
    IonToolbar,
    IonGrid,
    IonRow,
    IonCol,
    IonHeader,
    IonTitle,
    UserSetupModal,
  },

  data() {
    return {
      isModalOpen: false,
      steps: [
        { label: this.$t('profile') },
        { label: this.$t('application') },
        { label: this.$t('summary') },
      ],
      closeOutline,
      createOutline,
      informationCircleOutline,
      complete: {
        profile: false,
        password: false,
      },
    }
  },
  methods: {
    async closeModal() {
      // reset userCreationStore.currentStep to START
      this.userCreationStore.resetForm()
      this.complete = {}
      this.inApplicationSetup = 0
      await modalController.dismiss()
      // Force modal DOM cleanup for Ionic modals
      // This ensures the modal is fully removed and can be recreated cleanly
      const modalEl = document.querySelector('ion-modal')
      if (modalEl) {
        modalEl.remove()
      }
    },
    async saveData() {
      await this.setUserStoreData()
      // make another alert - are you sure you want to create this user?
      const alert = await alertController.create({
        header: this.$t('confirmUserName', {
          username: this.userCreationStore.getInProgressUserProfile.username,
        }),
        message: this.$t('setUserApplicationsAndRoles'),
        backdropDismiss: false,
        buttons: [
          {
            text: this.$t('cancel'),
            role: 'cancel',
          },
          {
            text: this.$t('next'),
            handler: async () => {
              this.userCreationStore.setActiveUser(
                this.userCreationStore.getInProgressUserProfile
              )
              await this.closeModal()
              const userSetupModal = await modalController.create({
                component: UserSetupModal,
                cssClass: 'xxlarge',
              })
              await userSetupModal.present()
            },
          },
        ],
      })
      await alert.present()
      // make another alert that lets the user know that a user with createdUser.username has been created
    },
    async setUserStoreData() {
      await this.userCreationStore.currentStep++
    },
    sectionComplete(section, value) {
      this.complete[section] = value
    },
  },
  computed: {
    ...mapStores(useUserCreationStore),
    ...mapStores(useAuthStore),
    ...mapStores(useAppStore),
    stepReadyForNext() {
      return this.complete.password && this.complete.profile
    },
  },
}
</script>

<style scoped>
.modal-content {
  display: flex;
  gap: 2rem;
  max-width: 68.75rem;
  margin: 0 auto;
}

.modal-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 0;
}

.modal-buttons-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-buttons-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

ion-modal {
  --width: 100%;
  --max-width: 75rem;
  --height: 90vh;
  --max-height: 90%;
}
/* Responsive media queries converted too */
@media (max-width: 768px) {
  .modal-buttons {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
    padding: 0.75rem;
  }

  .modal-buttons-left,
  .modal-buttons-right {
    justify-content: center;
    width: 100%;
  }
}

@media (max-width: 1024px) {
  .modal-content {
    flex-direction: column;
    gap: 1.5rem;
    padding: 0 1rem;
  }
}
ion-header ion-toolbar ion-icon {
  font-size: 1.5rem;
  padding: 0.25rem;
  cursor: pointer;
}
</style>
