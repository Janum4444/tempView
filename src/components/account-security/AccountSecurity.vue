<template>
  <ion-card>
    <ion-card-title>{{ $t('accountSecurity.accountSecurity') }}</ion-card-title>
    <i>
      {{ $t('accountSecurity.accountSecuritySubTitle') }}
    </i>
    <div v-if="featuresEnabled.AccountSettingSignInMethods">
      <p class="sub-title">{{ $t('accountSecurity.advisableSignIn') }}</p>
      <span class="micro-title">
        {{ $t('accountSecurity.microsoftAuthenticator') }}
        <a tabindex="0">{{ $t('change') }}</a>
      </span>
    </div>

    <div class="list-auth" v-if="featuresEnabled.AccountSettingSignInMethods">
      <div class="heading sign-in">
        <ion-icon :icon="addCircleOutline"></ion-icon>
        <span>{{ $t('accountSecurity.addSignInMethod') }}</span>
      </div>
    </div>
    <div class="list-auth" v-if="featuresEnabled.AccountSettingPhoneNumber">
      <div class="heading">
        <ion-icon :icon="callOutline"></ion-icon>
        <span>{{ $t('phoneNumber') }}</span>
      </div>
      <div class="value align" v-if="accountInformation.mobileNumber">
        <input
          type="text"
          data-testid="phoneNumber"
          :name="accountInformation.mobileNumber"
          v-model="accountInformation.mobileNumber"
          ref="mobileNumber"
          :class="{
            disabled: !editInput.includes('mobileNumber'),
          }"
          @blur="removeFromEditInput('mobileNumber')"
          @keypress.enter="removeFromEditInput('mobileNumber')"
        />
      </div>
      <ion-skeleton-text
        v-else
        :animated="true"
        style="width: 100%; height: 2.5rem"
      ></ion-skeleton-text>
      <div class="action">
        <ion-icon
          data-testid="editIcon"
          tabindex="0"
          :icon="createOutline"
          @click="editPhoneNumber()"
        ></ion-icon>
      </div>
    </div>
    <div class="list-auth" v-if="featuresEnabled.AccountSettingTOTP">
      <div class="heading">
        <ion-icon :icon="phonePortraitOutline"></ion-icon>
        <span>{{ $t('accountSecurity.authenticatorApp') }}</span>
      </div>
      <div class="value">{{ $t('accountSecurity.timeBasedTimePassword') }}</div>
      <div class="action">
        <ion-icon tabindex="0" :icon="closeOutline"></ion-icon>
      </div>
    </div>
  </ion-card>

  <ion-toast
    :is-open="isSaveSuccessful"
    css-class="paydisbustment-allocation-info success"
    :buttons="[{ text: 'x', role: 'cancel', color: 'light' }]"
    :duration="3000"
    :message="$t('yourRequestHasBeenProcessed')"
    :icon="checkmarkCircleOutline"
    @didDismiss="onToastDismissed"
  >
  </ion-toast>
</template>

<script lang="ts">
import { mapStores } from 'pinia'
import { IonCard, IonCardTitle, IonIcon, IonSkeletonText, IonToast } from '@ionic/vue'
import {
  addCircleOutline,
  callOutline,
  phonePortraitOutline,
  createOutline,
  closeOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons'
import { useAuthStore } from '../../store/auth'
import { modalController } from '@ionic/vue'
import { useAppStore } from '@/store/app'
import PhoneValidation from './PhoneValidation.vue'
import InternationalNumberInput from '../shared/InternationalNumberInput.vue'

export default {
  props: {
    userInfo: Object,
  },
  data() {
    return {
      addCircleOutline,
      callOutline,
      phonePortraitOutline,
      createOutline,
      closeOutline,
      checkmarkCircleOutline,
      editInput: [] as any,
      accountInformation: {} as any,
      isSaveSuccessful: false,
      featuresEnabled: {
        AccountSettingSignInMethods: false,
        AccountSettingTOTP: false,
        AccountSettingPhoneNumber: true,
      },
      isPhoneValid: false
    }
  },
  components: {
    IonCard,
    IonCardTitle,
    IonIcon,
    IonToast,
    IonSkeletonText,
  },
  computed: {
    ...mapStores(useAuthStore),
    ...mapStores(useAppStore),
  },
  methods: {
    inputEdit(value) {
      this.$refs[value]?.focus()
      if (value === '') {
        this.appStore.addError({ message: value + '' + this.$t('isRequired') })
      }
      if (!this.editInput.includes(value)) {
        this.editInput.push(value)
      }
    },
    checkMobileNumberValidation() {
      let isValid = false
      let err = {}
      if (this.accountInformation?.mobileNumber) {
        let phonevalidation = this.accountInformation?.mobileNumber.replace(/\D/g, '')
        if (phonevalidation.startsWith('1')) {
          phonevalidation = phonevalidation.slice(1)
        }
        if (phonevalidation.length === 0) {
          this.appStore.addError({
            message: this.$t('phoneNumber') + ' ' + this.$t('isRequired'),
          })
          isValid = false
          err['isRequiredError'] = true
        }
        if (phonevalidation.length < 10 || phonevalidation.length > 10) {
          this.appStore.addError({ message: this.$t('invalidPhoneNumber') })
          isValid = false
          err['invalidPhoneNumber'] = true
        }
      } else {
        err['isRequiredError'] = true
      }
      return { err, isValid }
    },

    async removeFromEditInput(value) {
      // validate phone number input
      if (value === 'mobileNumber') {
        const mobileNumbeValidation = this.checkMobileNumberValidation()
        if (!mobileNumbeValidation.isValid && mobileNumbeValidation.isRequiredError) {
          this.accountInformation.mobileNumber =
            this.authStore.accountInformation?.mobileNumber
        }
      }
      this.$refs[value].blur()
      const index = this.editInput.indexOf(value)
      if (index !== -1) {
        this.editInput.splice(index, 1)
      }
    },
    async editPhoneNumber() {
      const modal = await modalController.create({
        component: PhoneValidation,
        cssClass: 'asureid-modal',
        componentProps: {
          mobileNumber: this.accountInformation.mobileNumber,
        },
      })

      await modal.present()

      // on did dismiss then success toast
      await modal.onDidDismiss().then(async (event) => {
        if (event.data.verified) {
          this.accountInformation.mobileNumber = event.data.mobileNumber
          this.authStore.currentUser.phone_number = event.data.mobileNumber
          this.isSaveSuccessful = true
        }
      })
    },
    onToastDismissed() {
      this.isSaveSuccessful = false
    },
  },
  created() {
    this.accountInformation = JSON.parse(
      JSON.stringify(this.authStore.accountInformation)
    )

  },
}
</script>

<style scoped lang="scss">
a {
  color: var(--ion-color-primary) !important;
}

.micro-title {
  font-size: 1rem;
  line-height: 1.125rem;
  color: #333333;
  margin-bottom: 1rem;
}

.align {
  margin-left: -6rem;
}

.sub-title {
  font-size: 1.25rem;
  line-height: 2rem;
  color: #333333;
}

ion-card-title {
  color: var(--ion-color-primary);
}

.list-auth {
  width: 100%;
  background-color: #fafafa;
  border: 1px solid #d3d4d5;
  min-height: 50px;
  margin-top: 0.625rem;
  border-radius: 0.25rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;

  .heading {
    width: 11.25rem;
    display: flex;
    justify-content: start;
    align-items: center;
    margin-left: 0.625rem;
    color: var(--ion-color-primary);
    height: 100%;
    font-family: Roboto;
    font-weight: 500;

    span {
      font-size: 1rem;
      margin-left: 0.9375rem;
    }
  }

  .value {
    display: flex;
    justify-content: start;
    align-items: center;
    height: 100%;
    font-size: 1rem;

    input {
      width: 100%;
      border-color: var(--color-neutral-400);
      --border-color: var(--color-neutral-400);
      --border-width: 1px;
      font-size: 1rem;
    }
  }

  .action {
    display: flex;
    justify-content: start;
    align-items: center;
    margin-right: 0.625rem;
  }
}

p {
  color: #000000;
  margin-bottom: 3px;
}

i {
  margin: 10px 0px;
  font-size: 1rem;
  line-height: 1.125rem;
  color: #333333;
}

.disabled {
  pointer-events: none;
  background-color: transparent;
  border: none;
}

ion-icon {
  font-size: x-large;
  color: var(--ion-color-primary);
  cursor: pointer;
}

.sign-in {
  width: 100% !important;
}
.asure-portal-app {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  margin-top: 1rem;
}

@media only screen and (max-width: 75rem) {
  .heading {
    width: 8.125rem !important;
  }

  .sign-in {
    width: 100% !important;
  }

  .value {
    margin-left: 0.625rem;
  }

  .align {
    margin-left: 2rem;
  }

  .sub-title,
  .micro-title {
    font-size: 16px;
    line-height: 18px;
  }

  .micro-title {
    margin-top: 0.625rem;
  }
}
</style>
