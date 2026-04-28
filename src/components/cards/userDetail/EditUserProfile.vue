<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>Edit User Profile</ion-title>
      <ion-icon
        :icon="closeOutline"
        @click="onCancel"
        class="close-btn"
        role="button"
        slot="end"
      ></ion-icon>
    </ion-toolbar>
  </ion-header>

  <ion-content class="ion-padding split-modal-content">
    <form @submit.prevent="onSave" class="modal-form">
      <div class="form-field">
        <ion-label>First name</ion-label>
        <input type="text" v-model="firstName" required />
      </div>

      <div class="form-field">
        <ion-label>Last name</ion-label>
        <input type="text" v-model="lastName" required />
      </div>

      <div class="form-field">
        <ion-label>Email</ion-label>
        <input type="email" v-model="email" required />
      </div>

      <div class="form-field">
        <ion-label>Phone</ion-label>
        <div class="phone-input-wrapper">
          <InternationalNumberInput
            :model-value="phone"
            :disabled="!phoneEditEnabled"
            @change-number="onPhoneChange"
            @change-validity="onPhoneValidity"
          />
        </div>
      </div>
    </form>
  </ion-content>

  <ion-footer>
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="onCancel">Cancel</ion-button>
        </div>
        <div class="modal-buttons-right">
          <ion-button color="primary" @click="onSave" :disabled="!formValid"
            >Save</ion-button
          >
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { modalController } from '@ionic/vue'
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButton,
  IonIcon,
  IonContent,
  IonLabel,
  IonFooter,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import InternationalNumberInput from '@/components/shared/InternationalNumberInput.vue'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { UserFeatureFlags } from '@/common/FeatureFlags'

const props = defineProps({
  firstName: { type: String, required: false, default: '' },
  lastName: { type: String, required: false, default: '' },
  email: { type: String, required: false, default: '' },
  phone: { type: String, required: false, default: '' },
  avatarUrl: { type: String, required: false, default: '' },
})

const emit = defineEmits([])

const firstName = ref(props.firstName)
const lastName = ref(props.lastName)
const email = ref(props.email)
const phone = ref(props.phone)
const phoneValid = ref(true)

const phoneEditEnabled = computed(() => {
  const vendorFlags = useVendorFeatureFlags()
  const phoneFlag =
    vendorFlags.isFeatureEnabled(UserFeatureFlags.PhoneEdit) === 'on' ? true : false
  console.log('Phone Edit Enabled:', phoneFlag)
  return phoneFlag
})

const onPhoneChange = (val: string) => {
  phone.value = val
}
const onPhoneValidity = (valid: boolean) => {
  phoneValid.value = valid
}

const formValid = computed(() => {
  return firstName.value && lastName.value && email.value && phoneValid.value
})

const onCancel = async () => {
  await modalController.dismiss()
}

const onSave = async () => {
  await modalController.dismiss({
    updated: {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      phone: phone.value,
    },
  })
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

.close-btn {
  font-size: 1.5rem;
  padding: 0.25rem;
  cursor: pointer;
}

.phone-input-wrapper {
  width: 100%;
}

.form-field {
  margin-bottom: 0.75rem;
}

.form-field input {
  width: 100%;
  display: block;
  padding: 0.5rem;
  border: 1px solid #dcdcdc;
  border-radius: 4px;
}
.form-field input:disabled {
  background-color: #fafafa;
  cursor: not-allowed;
}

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

ion-label {
  display: block;
  margin-bottom: 0.5rem;
}
</style>
