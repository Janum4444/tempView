<template>
  <ion-card>
    <ion-card-content>
      <div class="profile-row">
        <div class="profile-picture-section">
          <div class="profile-avatar">
            <div
              class="avatar-initials"
              :style="{ color: fontColor, backgroundColor: backgroundColor }"
            >
              {{ userInitials }}
            </div>
            <!--<ion-icon :src="pencilIcon" class="create" />-->
          </div>
        </div>

        <div class="form-fields">
          <div class="user-row">
            <div class="form-group user-group">
              <label class="top-label">{{ $t('username') }}</label>
              <input
                class="user-field"
                :placeholder="$t('usernamePlaceholder')"
                type="text"
                disabled
                :value="userCreationStore.getInProgressUserProfile.username"
              />
            </div>
          </div>

          <div class="name-row">
            <div class="form-group name-group">
              <label class="top-label"
                >{{ $t('firstName') }} <span class="required">*</span></label
              >

              <input
                class="name-field"
                placeholder="First Name"
                v-only-letters
                type="text"
                name="firstName"
                v-model.lazy="userCreationStore.getInProgressUserProfile.firstName"
              />
            </div>

            <div class="form-group name-group">
              <label class="top-label"
                >{{ $t('lastName') }}<span class="required">*</span></label
              >

              <input
                class="name-field custom-input"
                placeholder="Last Name"
                v-only-letters
                type="text"
                name="lastName"
                v-model.lazy="userCreationStore.getInProgressUserProfile.lastName"
              />
            </div>
          </div>

          <div class="contact-row">
            <div class="form-group contact-group">
              <label class="top-label"
                >{{ $t('emailAddress') }}<span class="required">*</span></label
              >

              <input
                class="contact-field"
                placeholder="Email Address"
                type="email"
                v-model="userCreationStore.getInProgressUserProfile.email"
                @blur="validateEmail"
                name="emailf"
              />

              <p class="input-helper-text">
                {{ $t('egEmail', { email: 'email@address.com' }) }}
              </p>
              <ion-text color="danger" v-show="emailError">{{ emailError }}</ion-text>
            </div>

            <div class="form-group contact-group">
              <label class="top-label">{{ $t('mobilePhone') }}</label>

              <div class="international-phone-field-wrapper">
                <InternationalNumberInput
                  class="contact-field international-phone-field"
                  :model-value="userCreationStore.getInProgressUserProfile.phoneNumber"
                  @changeNumber="
                    userCreationStore.getInProgressUserProfile.phoneNumber = $event
                  "
                  @changeValidity="handlePhoneValidity"
                />
              </div>

              <p class="input-helper-text">{{ $t('egMobile') }}</p>
              <p v-show="phoneError" class="error-message">{{ phoneError }}</p>
            </div>
          </div>
        </div>
      </div>
      <InfoAlert
        class="info-alert"
        :icon="informationCircleOutline"
        :message="$t('EnsurePasswordNote')"
        v-if="passwordMethod === 'manual'"
      ></InfoAlert>
    </ion-card-content>
  </ion-card>
</template>

<script>
import { IonCard, IonCardContent, IonButton, IonIcon, IonText } from '@ionic/vue'
import DOMPurify from 'dompurify'
import InfoAlert from '@/components/shared/InfoAlert.vue'
import InternationalNumberInput from '@/components/shared/InternationalNumberInput.vue'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import { createOutline } from 'ionicons/icons'
import { useUserCreationStore } from '@/store/userCreation'
import { useAppStore } from '@/store/app'
import { mapStores } from 'pinia'

export default {
  name: 'UserProfile',
  emits: ['sectionComplete'],
  components: {
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    InfoAlert,
    InternationalNumberInput,
    IonText,
  },
  props: {
    passwordMethod: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      createOutline,
      phoneError: '',
      phoneIsValid: true,
      requiredFields: ['firstName', 'lastName', 'email'],
      username: '',
      pencilIcon: new URL('@/assets/svg/pencil.svg', import.meta.url).href,
      oldFirstName: '',
      oldLastName: '',
      emailError: '',
    }
  },

  computed: {
    ...mapStores(useUserCreationStore),
    ...mapStores(useAppStore),
    userInitials() {
      const firstName = this.userCreationStore.getInProgressUserProfile?.firstName
      const lastName = this.userCreationStore.getInProgressUserProfile?.lastName

      if (!firstName || !lastName) {
        return 'NA'
      }

      const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : ''
      const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : ''

      return firstInitial + lastInitial || 'NA'
    },

    fontColor() {
      const firstLetter =
        this.userCreationStore.getInProgressUserProfile?.firstName
          ?.charAt(0)
          .toLowerCase() || 'n'

      const avatarFontColors = {
        ae: '#755017',
        fj: '#610004',
        ko: '#006C93',
        pt: '#213265',
        uz: '#00516C',
      }

      if (firstLetter >= 'a' && firstLetter <= 'e') return avatarFontColors.ae
      if (firstLetter >= 'f' && firstLetter <= 'j') return avatarFontColors.fj
      if (firstLetter >= 'k' && firstLetter <= 'o') return avatarFontColors.ko
      if (firstLetter >= 'p' && firstLetter <= 't') return avatarFontColors.pt
      if (firstLetter >= 'u' && firstLetter <= 'z') return avatarFontColors.uz

      return avatarFontColors.uz // default
    },

    backgroundColor() {
      const firstLetter =
        this.userCreationStore.getInProgressUserProfile?.firstName
          ?.charAt(0)
          .toLowerCase() || 'n'

      const avatarBackgroundColors = {
        ae: '#F9D6A5',
        fj: '#FFC0C2',
        ko: '#85F1FF',
        pt: '#A8BCF9',
        uz: '#8DE1FF',
      }

      if (firstLetter >= 'a' && firstLetter <= 'e') return avatarBackgroundColors.ae
      if (firstLetter >= 'f' && firstLetter <= 'j') return avatarBackgroundColors.fj
      if (firstLetter >= 'k' && firstLetter <= 'o') return avatarBackgroundColors.ko
      if (firstLetter >= 'p' && firstLetter <= 't') return avatarBackgroundColors.pt
      if (firstLetter >= 'u' && firstLetter <= 'z') return avatarBackgroundColors.uz

      return avatarBackgroundColors.uz // default
    },
  },

  methods: {
    hasPhoneNumber(phoneValue = this.userCreationStore.getInProgressUserProfile.phoneNumber) {
      return (phoneValue || '').replace(/\D/g, '').length > 0
    },

    handlePhoneValidity(isValid) {
      this.phoneIsValid = !!isValid

      if (!this.hasPhoneNumber()) {
        this.phoneError = ''
        this.checkSectionComplete()
        return
      }

      this.phoneError = isValid
        ? ''
        : this.$t('accountSecurity.phoneNumberNewValidationError')

      this.checkSectionComplete()
    },

    validateEmail() {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!this.userCreationStore.getInProgressUserProfile?.email) {
        this.emailError = this.$t('emailRequired')
      } else if (
        !emailRegex.test(this.userCreationStore.getInProgressUserProfile.email)
      ) {
        this.emailError = this.$t('validEmail')
      } else {
        this.emailError = ''
      }
    },
    
    async updateUsername() {
      this.$emit('sectionComplete', false)
      if (
        !this.userCreationStore.getInProgressUserProfile.firstName ||
        !this.userCreationStore.getInProgressUserProfile.lastName
      ) {
        return ''
      }
      const newUsername = await this.userCreationStore.generateUsername(
        this.userCreationStore.getInProgressUserProfile.firstName +
          '.' +
          this.userCreationStore.getInProgressUserProfile.lastName
      )
      this.userCreationStore.getInProgressUserProfile.username = newUsername
        .toString()
        .toLowerCase()
    },

    checkSectionComplete() {
      const profile = this.userCreationStore.getInProgressUserProfile

       // Always validate email before checking completeness
      this.validateEmail()

      const allFilled = this.requiredFields.every((field) => {
        const filled = profile && profile[field] && profile[field].trim() !== ''
        return filled
      })

      const hasPhoneNumber = this.hasPhoneNumber(profile?.phoneNumber)
      const isPhoneComplete = !hasPhoneNumber || this.phoneIsValid

      if (hasPhoneNumber && !this.phoneIsValid) {
        this.phoneError = this.$t('accountSecurity.phoneNumberNewValidationError')
      }

      const isComplete =
        allFilled && !this.emailError && isPhoneComplete && !!profile?.username
      this.$emit('sectionComplete', isComplete)

      if (allFilled && !this.emailError && isPhoneComplete && !profile?.username) {
        this.appStore.setLoading(true)
      } else {
        this.appStore.setLoading(false)
      }
    },
  },

  mounted() {
    // Add a small delay to ensure the store is properly initialized
    this.$nextTick(() => {
      this.checkSectionComplete()
    })
  },

  watch: {
    'userCreationStore.currentStep': {
      handler(newStep) {
        if (newStep === ProfileStepperStep.APPLICATIONS) {
          const sanitizedPhoneNumber =
            this.userCreationStore.getInProgressUserProfile.phoneNumber?.replace(
              /\D/g,
              ''
            )
          const normalizedPhoneNumber = sanitizedPhoneNumber
            ? `+${sanitizedPhoneNumber}`
            : ''
          this.userCreationStore.createUserData('profileData', {
            firstName: DOMPurify.sanitize(
              this.userCreationStore.getInProgressUserProfile.firstName
            ),
            lastName: DOMPurify.sanitize(
              this.userCreationStore.getInProgressUserProfile.lastName
            ),
            email: DOMPurify.sanitize(
              this.userCreationStore.getInProgressUserProfile.email
            ),
            phoneNumber: DOMPurify.sanitize(normalizedPhoneNumber),
            username: this.userCreationStore.getInProgressUserProfile.username,
          })
        }
      },
      immediate: true,
    },
    'userCreationStore.getInProgressUserProfile.phoneNumber': {
      handler(newPhoneNumber, oldPhoneNumber) {
        if (!this.hasPhoneNumber(newPhoneNumber)) {
          this.phoneIsValid = true
          this.phoneError = ''
        }
        this.checkSectionComplete()
      },
    },
    'userCreationStore.getInProgressUserProfile.firstName': {
      async handler(newFirstName, oldFirstName) {
        if (newFirstName !== oldFirstName) {
          await this.updateUsername()
          this.checkSectionComplete()
        }
      },
    },
    'userCreationStore.getInProgressUserProfile.lastName': {
      async handler(newLastName, oldLastName) {
        if (newLastName !== oldLastName) {
          await this.updateUsername()
          this.checkSectionComplete()
        }
      },
    },
    'userCreationStore.getInProgressUserProfile.email': {
      handler(newEmail, oldEmail) {
        if (newEmail !== oldEmail) {
          this.validateEmail()
          this.checkSectionComplete()
        }
      },
    },
  },
}
</script>

<style scoped>
ion-card {
  height: auto;
  min-height: 62vh;
}

.user-card {
  background: #fafafa;
  border-radius: 12px;
  box-shadow: 0 4px 16px 0 rgba(60, 60, 60, 0.12),
    /* bottom shadow */ 4px 0 16px 0 rgba(60, 60, 60, 0.08),
    /* right shadow */ 0 0 0 1px #e0e0e0;

  padding: 32px 62px 24px 32px;
  margin-bottom: 16px;
  height: 62vh;
}

.profile-row {
  display: flex;
  align-items: flex-start;
  gap: 50px;
}

.profile-picture-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 110px;
  margin-top: 0;
  margin-bottom: 10px;
}

.profile-avatar {
  position: relative;
  width: 104px;
  height: 104px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.avatar-initials {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(60, 60, 60, 0.08);
}

.profile-avatar ion-icon.create {
  position: absolute;
  bottom: 0;
  right: 0;
  font-size: 1rem;
  color: var(--ion-color-primary);
  cursor: pointer;
  background-color: #ffffff;
  border-radius: 50%;
  padding: 0.25rem;
  border: 2px solid var(--ion-color-primary);
}

.form-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 3rem;
}

.name-row,
.contact-row,
.user-row {
  display: flex;
  gap: 32px;
  margin-bottom: 10px;
}

.user-row {
  width: 48%;
}

.name-group,
.contact-group,
.user-group {
  flex: 1;
  margin-bottom: 4px;
}

ion-item {
  --padding-start: 0rem;
  --padding-end: 0rem;
}

input.user-field,
input.name-field,
input.contact-field {
  width: 100%;
  margin-top: 4px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

input.user-field:focus,
input.name-field:focus,
input.contact-field:focus {
  border-color: var(--ion-color-primary);

  outline: none;
}

.international-phone-field-wrapper {
  margin-top: 4px;
}

:global(.contact-group:has(.international-phone-field-wrapper .iti__dropdown-content:not(.iti__hide))) {
  padding-bottom: 10rem;
}

:global(.contact-group:has(.international-phone-field-wrapper .iti__dropdown-content:not(.iti__hide)) .input-helper-text),
:global(.contact-group:has(.international-phone-field-wrapper .iti__dropdown-content:not(.iti__hide)) .error-message) {
  visibility: hidden;
}

.international-phone-field-wrapper :deep(.iti) {
  width: 100% !important;
}

.international-phone-field {
  --intl-input-border-color: rgb(0, 0, 0);
}

.required {
  color: red;
}

.input-helper-text {
  font-size: 12px;
  color: #757575;
  margin-top: 4px;
  margin-bottom: 0;
}
input[disabled] {
  background-color: #ededed;
  color: #757575;
  border-color: #757575;
  cursor: not-allowed;
}

/* Medium screens (tablets, < 1024px) */

@media (max-width: 1024px) {
  .user-card {
    height: auto;
  }

  .form-fields {
    padding-top: 2rem;
  }

  .profile-row {
    flex-direction: column;
    gap: 16px;
  }
}

/* Small screens (phones, < 768px) */

@media (max-width: 768px) {
  .name-row,
  .contact-row,
  .user-row {
    flex-direction: column;
    gap: 12px;
  }

  .user-row {
    width: 100%;
  }

  .name-group,
  .contact-group,
  .user-group {
    width: 100%;
  }

  .profile-avatar {
    margin-bottom: 8px;
  }
  .profile-picture-section {
    width: 100%;
  }
  .form-fields {
    width: 100%;
  }
}
</style>
