<template>
  <ion-header>
    <ion-toolbar>
      <ion-card-title class="modal-title">{{ $t('tenantDetails.title') }}</ion-card-title>
      <ion-button
        class="close-btn"
        @click="closeModal"
        slot="end"
        fill="clear"
        data-testid="close-modal-btn"
      >
        <ion-icon :icon="closeOutline" role="button"></ion-icon>
      </ion-button>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <TenantDetailsForm
      ref="tenantForm"
      mode="edit"
      :initialData="tenantDetails"
      @update:formData="handleFormUpdate"
    />
  </ion-content>
  <ion-footer>
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }}</ion-button>
        </div>
        <div class="modal-buttons-right">
          <ion-button
            :disabled="isFormIncomplete"
            data-testid="edit-tenant-btn"
            @click="updateTenant"
            fill="solid"
            class="save-btn"
          >
            {{ $t('save') }}
          </ion-button>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script lang="ts">
import { closeOutline } from 'ionicons/icons'
import { alertController, modalController } from '@ionic/vue'
import { mapStores } from 'pinia'
import { useTenantsStore } from '@/store/tenants'
import { useAppStore } from '@/store/app'
import TenantDetailsForm from '@/components/tenant/TenantDetailsForm.vue'

export default {
  components: { TenantDetailsForm },
  name: 'EditTenantModal',
  data() {
    return {
      tenantDetails: {} as any,
      originalData: '',
      currentData: {} as any,
      dirty: false,
      closeOutline,
    }
  },
  computed: {
    ...mapStores(useTenantsStore),
    ...mapStores(useAppStore),
    isFormIncomplete() {
      return (
        !this.currentData.displayName ||
        !this.currentData.emailSenderAddress ||
        !this.currentData.subdomain
      )
    },
  },
   created() {
    const current = JSON.parse(JSON.stringify(this.tenantsStore.currentTenant))
    if (current) {
      this.tenantDetails = current
      this.currentData = { ...current }
      this.originalData = this.getComparisonString({ ...current, logoFile: null })
    }
  },
  methods: {
    getComparisonString(data) {
      // Create a copy and normalize for comparison
      const normalize = { ...data }
      delete normalize.logoFile // Ignore logoFile object for string comparison
      return JSON.stringify(normalize)
    },
    handleFormUpdate(data) {
      this.currentData = data
      this.dirty =
        this.getComparisonString(data) !== this.originalData || !!data.logoFile
    },
    async closeModal() {
      if (this.dirty) {
        const alert = await alertController.create({
          header: 'Confirm',
          message: 'Changes will not be saved. Are you sure you want to close?',
          buttons: [
            {
              text: 'No',
              role: 'cancel',
            },
            {
              text: 'Yes',
              role: 'confirm',
              handler: () => {
                modalController.dismiss()
              },
            },
          ],
        })
        await alert.present()
      } else {
        modalController.dismiss()
      }
    },
    async updateTenant() {
      if (this.isFormIncomplete) {
        this.appStore.addError({ message: this.$t('formIncomplete') })
        return
      }

      try {
        let logoUrl = this.currentData.logoUrl

        // Handle logo upload if a new file was selected
        if (this.currentData.logoFile) {
          const presignedUrl = await this.tenantsStore.uploadLogo(this.currentData.logoFile)
          logoUrl = presignedUrl.split('?')[0]
        }

        const payload = {
          displayName: this.currentData.displayName,
          emailSenderAddress: this.currentData.emailSenderAddress,
          subdomain: this.currentData.subdomain,
          logoUrl: logoUrl,
        }

        await this.tenantsStore.updateTenant(this.tenantDetails.id, payload)
        modalController.dismiss()
      } catch (error) {
        console.error('Failed to update tenant:', error)
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.close-btn {
  --background-hover: transparent !important;
  --ripple-color: transparent;
  font-size: 1.5rem;
}

.modal-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1rem;
  width: 100%;
}

.save-btn {
  --background: #006c93;
}

ion-content {
   overflow: hidden !important;
  &::part(scroll) {
    padding-inline-end: 0rem;
    height: 100%;
  }
}
</style>
