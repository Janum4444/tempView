<template>
  <ion-card>
    <ion-card-title> {{ $t('userInfo') }}</ion-card-title>
    <p class="sub-title">{{ $t('viewPersonalSetting') }}</p>
    <ion-row>
      <ion-col size="8" size-md="2" size-lg="3" v-if="features.AccountSettingImage">
        <div class="img-container">
          <UploadImage />
        </div>
      </ion-col>
      <ion-col size="8">
        <div class="list-item" v-if="features.AccountSettingName">
          <div class="key">{{ $t('firstName') }}</div>
          <div class="value">
            <input
              type="text"
              data-testid="firstName"
              :name="accountInformation.firstName"
              v-model="accountInformation.firstName"
              :class="{
                disabled: !editInput.includes('firstName'),
              }"
              @blur="removeFromEditInput('firstName')"
              @keypress.enter="removeFromEditInput('firstName')"
              ref="firstName"
            />
          </div>

          <ion-icon
            data-testid="editIconFirstName"
            tabindex="0"
            :icon="createOutline"
            @keypress.enter="inputEdit('firstName')"
            @click="inputEdit('firstName')"
          ></ion-icon>
        </div>
        <ion-skeleton-text
          v-else
          :animated="true"
          style="width: 100%; height: 2.5rem"
        ></ion-skeleton-text>
        <div class="list-item" v-if="features.AccountSettingName">
          <div class="key">{{ $t('lastName') }}</div>
          <div class="value">
            <input
              type="text"
              data-testid="lastName"
              :name="accountInformation.lastName"
              v-model="accountInformation.lastName"
              :class="{
                disabled: !editInput.includes('lastName'),
              }"
              @keypress.enter="removeFromEditInput('lastName')"
              @blur="removeFromEditInput('lastName')"
              ref="lastName"
            />
          </div>
          <ion-icon
            tabindex="0"
            data-testid="editIconLastName"
            :icon="createOutline"
            @keypress.enter="inputEdit('lastName')"
            @click="inputEdit('lastName')"
          ></ion-icon>
        </div>
        <ion-skeleton-text
          v-else
          :animated="true"
          style="width: 100%; height: 2.5rem"
        ></ion-skeleton-text>
        <div class="list-item" v-if="features.AccountSettingEmail">
          <div class="key">{{ $t('email') }}</div>

          <div class="value">
            <input
              type="text"
              :name="accountInformation.email"
              v-model="accountInformation.email"
              data-testid="email"
              :class="{
                disabled: !editInput.includes('email'),
              }"
              @keypress.enter="removeFromEditInput('email')"
              @blur="removeFromEditInput('email')"
              ref="email"
            />
          </div>
          <ion-icon
            data-testid="editIconEmail"
            tabindex="0"
            :icon="createOutline"
            @keypress.enter="inputEdit('email')"
            @click="inputEdit('email')"
          ></ion-icon>
        </div>
        <ion-skeleton-text
          v-else
          :animated="true"
          style="width: 100%; height: 2.5rem"
        ></ion-skeleton-text>
      </ion-col>
    </ion-row>
    <div class="asure-portal-app">
      <ion-button
        data-testid="saveButton"
        @click="updateAccountInformation(accountInformation)"
        slot="end"
        class="btn btn-primary cloud"
      >
        {{ $t('save') }}
      </ion-button>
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
import { createOutline, checkmarkCircleOutline } from 'ionicons/icons'
import { useAuthStore } from '../../store/auth'
import UploadImage from '../shared/UploadImage.vue'
import { useAppStore } from '@/store/app'
import {
  IonCard,
  IonCol,
  IonIcon,
  IonRow,
  IonSkeletonText,
  IonCardTitle,
  IonToast,
  IonButton,
} from '@ionic/vue'

export default {
  props: {
    userInfo: Object,
  },
  data() {
    return {
      createOutline,
      editInput: [] as any,
      accountInformation: {} as any,
      checkmarkCircleOutline,
      isSaveSuccessful: false,
      features: {
        AccountSettingImage: false,
        AccountSettingName: true,
        AccountSettingEmail: true,
      },
    }
  },
  components: {
    UploadImage,
    IonSkeletonText,
    IonIcon,
    IonRow,
    IonCol,
    IonCard,
    IonCardTitle,
    IonToast,
    IonButton,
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
    async removeFromEditInput(value) {
      // validate that the input is not empty
      if (this.accountInformation[value] === '') {
        this.appStore.addError({ message: this.$t(value) + ' ' + this.$t('isRequired') })
        this.accountInformation[value] = this.authStore.accountInformation[value]
      }
      // check email for valid email address toast if not valid
      if (value === 'email') {
        const email = this.accountInformation?.email
        if (email && (!email.includes('@') || !email.includes('.'))) {
          this.appStore.addError({ message: this.$t('invalidEmail') })
          this.accountInformation.email = this.authStore.accountInformation.email
        }
      }
      this.$refs[value].blur()
      const index = this.editInput.indexOf(value)
      if (index !== -1) {
        this.editInput.splice(index, 1)
      }
    },
    onToastDismissed() {
      this.isSaveSuccessful = false
    },
    async updateAccountInformation(accountInformation) {
      await this.authStore.updateAccountInformation(accountInformation)
      this.isSaveSuccessful = true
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
ion-col {
  padding: 0 0 1.25rem 0 !important;
}
.sub-title {
  font-size: 1.125rem;
  font-weight: 500;
  color: #333333;
}

.list-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 2.5rem;
  margin-top: 0.625rem;
  background-color: #fafafa;
  align-items: center;
  width: 100%;
  border: 1px solid #d3d4d5;

  ion-icon {
    margin-right: 0.625rem;
    margin-left: 0.625rem;
  }

  border-radius: 0.25rem;

  .key {
    margin-left: 0.625rem;
    width: 30%;
    color: var(--ion-color-primary);
    font-weight: 500;
  }

  .value {
    display: flex;
    width: 70%;
    justify-content: start;

    input {
      width: 100%;
      border-color: var(--color-neutral-400);
      --border-color: var(--color-neutral-400);
      --border-width: 1px;
      font-family: Roboto;
      font-size: 1rem;
    }
  }
}

.img-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  img {
    width: 6.25rem;
    height: 6.25rem;
    border-radius: 50%;
  }

  button {
    margin-top: 1.25rem;
  }
}

.disabled {
  pointer-events: none;
  background-color: transparent;
  border: none;
}

ion-icon,
ion-card-title {
  font-size: x-large;
  color: var(--ion-color-primary);
  cursor: pointer;
}
.asure-portal-app {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  margin-top: 1rem;
}
</style>
