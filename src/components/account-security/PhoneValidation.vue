<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ $t('accountSecurity.phoneNumberUpdatetitle') }}</ion-title>
      <ion-buttons slot="end">
        <ion-button @click="cancel" fill="clear">
          <ion-icon :icon="closeOutline"></ion-icon>
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="asure-portal-app">
    <fieldset v-if="step === 0">
      <ion-label>{{ $t('accountSecurity.phoneNumberNewLabel') }}</ion-label>
      <InternationalNumberInput
        v-show="!submitting"
        style="width: 100%;"
        :model-value="phoneNumber"
        :placeholder="$t('accountSecurity.phoneNumberNewPlaceholder')"
        :disabled="phoneDisabled"
        @changeNumber="phoneNumber = $event"
        @changeValidity="isPhoneError = !$event"
        @changeErrorCode="handleChangeErrorCode($event)"
      />
      <ion-skeleton-text
        v-show="submitting"
        :animated="true"
        style="width: 100%; height: 2.5rem"
      ></ion-skeleton-text>
      <p class="error">
        {{ isPhoneError ? $t('accountSecurity.phoneNumberNewValidationError') : '' }}
      </p>
    </fieldset>
    <fieldset v-if="step === 1">
      <ion-label>{{ $t('accountSecurity.phoneNumberNewVerificationMsg') }}</ion-label>
      <input
        v-if="!submitting"
        type="text"
        v-model="verificationCode"
        :placeholder="$t('accountSecurity.verificationCode')"
        :disabled="verificationCodeDisabled"
      />
      <ion-skeleton-text
        v-else
        :animated="true"
        style="width: 100%; height: 2.5rem"
      ></ion-skeleton-text>
      <p class="error">
        {{ isError ? $t('accountSecurity.invalidVerificationCode') : '' }}
      </p>
    </fieldset>
  </ion-content>
  <ion-footer>
    <ion-toolbar v-if="!submitting && !submitted">
      <div class="d-flex flex-column">
        <div class="d-flex flex-row center">
          <ion-buttons slot="start" class="asure-portal-app">
            <ion-button @click="cancel" class="btn btn-link cloud">
              {{ $t('cancel') }}
            </ion-button>
          </ion-buttons>
          <ion-buttons v-if="!disableFormEdit" slot="end">
            <ion-button
              class="btn btn-primary cloud"
              v-if="step === 0"
              :disabled="!phoneNumber || (phoneNumber && phoneDisabled)"
              @click="submitPhoneNumber()"
            >
              {{ $t('next') }}
            </ion-button>
            <ion-button
              class="btn btn-primary cloud"
              :disabled="
                !verificationCode || (verificationCode && verificationCodeDisabled)
              "
              @click="submitVerificationCode()"
              v-else
            >
              {{ $t('save') }}
            </ion-button>
          </ion-buttons>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import { modalController } from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import { useAuthStore } from '@/store/auth'
import { asureIdActions } from '@/store/asureid'
import {
  IonIcon,
  IonToast,
  IonToolbar,
  IonFooter,
  IonHeader,
  IonTitle,
  IonButtons,
  IonButton,
  IonSkeletonText,
  IonContent,
  IonLabel,
} from '@ionic/vue'
import InternationalNumberInput from '../shared/InternationalNumberInput.vue'
const disableFormEdit = ref(false)
const submitting = ref(false)
const submitted = ref(false)
const step = ref(0)
const phoneNumber = ref('')
const isError = ref(false)
const isPhoneError = ref(false)
const verificationCode = ref('')
const phoneDisabled = ref(false)
const verificationCodeDisabled = ref(false)
const verified = ref(false)
const isSaveSuccessful = ref(false)
const errorCode = ref<number | null>(null)

const props = defineProps<{
  mobileNumber: string
}>()

phoneNumber.value = props.mobileNumber;

const handleChangeErrorCode = (code: number) => {
  errorCode.value = code
}

const cancel = async () => {
  // cancel logic
  await modalController.dismiss({
    mobileNumber: phoneNumber.value,
    verified: verified.value,
  })
}
const submitPhoneNumber = async () => {
  submitting.value = true
  // submit logic
  if (!isPhoneError.value) {
    phoneDisabled.value = true
    const authStore = useAuthStore()

    const validate = await asureIdActions.initiateSMSVerification(
      phoneNumber.value,
      authStore.getUsername,
      authStore.getSessionId
    );

    if (validate) {
      step.value = 1
      phoneDisabled.value = false
      verificationCodeDisabled.value = false
      isSaveSuccessful.value = true
    } else {
      isPhoneError.value = true
      phoneDisabled.value = false
      verificationCode.value = ''
      verificationCodeDisabled.value = false
    }
  }
  submitting.value = false
}
const submitVerificationCode = async () => {
  // submit logic
  submitting.value = true
  if (!isError.value) {
    phoneDisabled.value = false
    verificationCodeDisabled.value = true
    const authStore = useAuthStore()

    const validate = await asureIdActions.validateSMSVerification(
      phoneNumber.value,
      authStore.getUsername,
      verificationCode.value
    );

    if (validate) {
      // close the modal and do a success toast
      verificationCodeDisabled.value = true
      phoneDisabled.value = false
      verified.value = true
      await cancel()
    } else {
      verificationCodeDisabled.value = false
      phoneDisabled.value = false
    }
  }
  submitting.value = false
}
</script>

<style scoped lang="scss">
ion-content {
  --padding-top: 4.75rem;
  --padding-start: 6rem;
  --padding-end: 6rem;
}
.flex-row {
  display: flex;
  flex-direction: row;
  &.center {
    justify-content: center;
    gap: 2rem;
  }
}
fieldset {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
</style>
