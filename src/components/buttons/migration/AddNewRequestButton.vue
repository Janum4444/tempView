<template>
  <div>
    <ion-button color="primary" @click="openModal">
      <slot>{{ $t('addNewRequest') }}</slot>
    </ion-button>
  </div>
</template>

<script>
import { modalController, IonButton } from '@ionic/vue'
import EditMigrationModal from '@/components/modals/migration/EditMigrationModal.vue'
export default {
  name: 'AddNewRequestButton',
  components: { IonButton },
  props: {
    cssClass: {
      type: String,
      default: 'large',
    },
    backdropDismiss: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    async openModal() {
      const modal = await modalController.create({
        component: EditMigrationModal,
        cssClass: this.cssClass,
        backdropDismiss: this.backdropDismiss,
        componentProps: { mode: 'create' },
      })
      await modal.present()
    },
  },
  expose: ['openModal'],
}
</script>
