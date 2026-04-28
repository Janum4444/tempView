<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title> {{ $t('basicProfile') }}</ion-card-title>
      <ion-card-subtitle>{{ $t('selectPasswordMethod') }}</ion-card-subtitle>
    </ion-card-header>

    <ion-card-content>
      <div class="password-method">
        <ion-radio-group
          v-model="userCreationStore.inProgressUser.password.passwordMethod"
        >
          <ion-item>
            <ion-radio
              slot="start"
              value="invite"
              @click="userCreationStore.inProgressUser.password.passwordMethod = 'invite'"
              checked="passwordMethod == 'invite"
              data-testid="invite-password-radio"
              name="passwordMethod"
              id="inviteUser"
              label-placement="end"
            >
              {{ $t('inviteUser') }}</ion-radio
            >
          </ion-item>

          <ion-item>
            <ion-radio
              slot="start"
              value="manual"
              @click="userCreationStore.inProgressUser.password.passwordMethod = 'manual'"
              data-testid="manual-password-radio"
              name="passwordMethod"
              id="setUserPassword"
              label-placement="end"
              >{{ $t('setUserPassword') }}</ion-radio
            >
          </ion-item>

          <ion-item
            v-if="userCreationStore.inProgressUser.password.passwordMethod === 'manual'"
          >
            <ion-checkbox
              slot="start"
              @click="
                userCreationStore.inProgressUser.password.requireChangeOnFirstLogin =
                  !userCreationStore.inProgressUser.password.requireChangeOnFirstLogin
              "
              :checked="
                userCreationStore.inProgressUser.password.requireChangeOnFirstLogin
              "
            ></ion-checkbox>

            <ion-label class="require-change-label">{{
              $t('requirePasswordChange')
            }}</ion-label>
          </ion-item>
        </ion-radio-group>
      </div>

      <!-- Password Fields (shown when manual is selected) -->

      <div
        v-if="userCreationStore.inProgressUser.password.passwordMethod === 'manual'"
        class="password-fields"
      >
        <div class="form-group">
          <label class="top-level"
            >{{ $t('newPassword') }}<span class="required">*</span></label
          >

          <div class="password-input-wrapper">
            <input
              class="name-field"
              v-model="userCreationStore.inProgressUser.password.password"
              :type="showPassword ? 'text' : 'password'"
              @input="evaluatePasswordStrength"
              placeholder="Enter password"
              name="password"
            />

            <button type="button" class="eye-btn" @click="togglePasswordVisibility">
              <ion-icon :icon="showPassword ? eyeOutline : eyeOffOutline"></ion-icon>
            </button>
          </div>

          <!-- Strength Bar -->

          <div class="password-strength-bar">
            <div :class="['strength-segment', strengthScore >= 1 ? 'filled' : '']"></div>

            <div :class="['strength-segment', strengthScore >= 2 ? 'filled' : '']"></div>

            <div :class="['strength-segment', strengthScore >= 3 ? 'filled' : '']"></div>

            <div :class="['strength-segment', strengthScore >= 4 ? 'filled' : '']"></div>
          </div>

          <!-- Actions -->

          <div class="password-actions">
            <span class="generate-link" @click="generatePassword">{{
              $t('generatePassword')
            }}</span>

            <span class="strength-label">{{ strengthLabel }}</span>
          </div>

          <!-- Password Requirements Display -->
          <div v-if="passwordRequirements.length > 0" class="password-requirements">
            <div
              v-for="requirement in passwordRequirements"
              :key="requirement.id"
              :class="['requirement-item', requirement.isMet ? 'met' : 'unmet']"
            >
              <ion-icon :icon="requirement.isMet ? checkmarkCircle : closeCircle"></ion-icon>
              <span>{{ requirement.description }}</span>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="top-level"
            >{{ $t('confirmPassword') }} <span class="required">*</span></label
          >

          <div class="password-input-wrapper">
            <input
              class="name-field"
              v-model="userCreationStore.inProgressUser.password.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Enter confirm password"
              name="confirmPassword"
            />

            <button
              type="button"
              class="eye-btn"
              @click="toggleConfirmPasswordVisibility"
            >
              <ion-icon
                :icon="showConfirmPassword ? eyeOutline : eyeOffOutline"
              ></ion-icon>
            </button>
          </div>
        </div>

        <p
          class="password-note"
          v-if="
            userCreationStore.inProgressUser.password.confirmPassword &&
            userCreationStore.inProgressUser.password.password !=
            userCreationStore.inProgressUser.password.confirmPassword
          "
        >
          {{ $t('passwordNotMatch') }}
        </p>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts">
import {
  IonIcon,
  IonItem,
  IonLabel,
  IonRadioGroup,
  IonRadio,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCheckbox,
} from '@ionic/vue'
import DOMPurify from 'dompurify'
import { eyeOutline, eyeOffOutline, checkmarkCircle, closeCircle } from 'ionicons/icons'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import { useUserCreationStore } from '@/store/userCreation'
import { usePasswordPolicyStore } from '@/store/passwordPolicy'
import { mapStores } from 'pinia'
export default {
  name: 'PasswordSection',

  components: {
    IonIcon,
    IonItem,
    IonLabel,
    IonRadioGroup,
    IonRadio,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCheckbox,
  },

  data() {
    return {
      passwordMethod: '',
      password: '',
      eyeOutline,
      eyeOffOutline,
      checkmarkCircle,
      closeCircle,
      showPassword: false,
      showConfirmPassword: false,
      requireChangeOnFirstLogin: false,
      confirmPassword: '',
      PASSWORD_LENGTH_MIN: 16,
      PASSWORD_LENGTH_MAX: 30,
      NUMBERS: '0123456789',
      UPPERCASE_LETTERS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      LOWERCASE_LETTERS: 'abcdefghijklmnopqrstuvwxyz',
      SPECIAL_CHARACTERS: '~!@#$%^&*<>:;',
      strengthScore: 0,
      strengthLabel: '',
      requiredFields: ['passwordMethod', { manual: ['password', 'confirmPassword'] }],
    }
  },
  computed: {
    CHARACTER_LISTS() {
      return [
        this.UPPERCASE_LETTERS,
        this.LOWERCASE_LETTERS,
        this.NUMBERS,
        this.SPECIAL_CHARACTERS,
      ]
    },
    passwordRequirements() {
      const password = this.userCreationStore.inProgressUser.password.password
      if (this.passwordPolicyStore && this.passwordPolicyStore.getPasswordRequirements) {
        return this.passwordPolicyStore.getPasswordRequirements(password)
      }
      return []
    },
    ...mapStores(useUserCreationStore, usePasswordPolicyStore),
  },
  methods: {
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword
    },

    toggleConfirmPasswordVisibility() {
      this.showConfirmPassword = !this.showConfirmPassword
    },

    randomNumber(min: number, max: number): number {
      min = Math.ceil(min)
      max = Math.floor(max)
      return Math.floor(Math.random() * (max - min + 1)) + min
    },

    generatePassword() {
      try {
        const config = this.passwordPolicyStore?.tenantPasswordConfig
        if (!config) {
          // Fallback to current generation if no policy is available
          return this.generateFallbackPassword()
        }

      const length = Math.max(config.minLength, 12)
      let password = ''
      let characterSets = []

      // Build character sets based on policy
      if (config.uppercaseLetter) characterSets.push(this.UPPERCASE_LETTERS)
      if (config.lowercaseLetter) characterSets.push(this.LOWERCASE_LETTERS)
      if (config.numbers) characterSets.push(this.NUMBERS)
      if (config.symbols) characterSets.push(this.SPECIAL_CHARACTERS)

      // If no character sets are required, use all
      if (characterSets.length === 0) {
        characterSets = this.CHARACTER_LISTS
      }

      // Ensure at least one character from each required set
      characterSets.forEach(set => {
        password += set.charAt(this.randomNumber(0, set.length - 1))
      })

      // Fill remaining length
      const allChars = characterSets.join('')
      while (password.length < length) {
        password += allChars.charAt(this.randomNumber(0, allChars.length - 1))
      }

      // Shuffle password to randomize character positions
      password = password.split('').sort(() => Math.random() - 0.5).join('')

      // Ensure we don't exceed max length if specified
      if (config.maxLength > 0 && password.length > config.maxLength) {
        password = password.substring(0, config.maxLength)
      }

        this.userCreationStore.inProgressUser.password.password = password
        this.userCreationStore.inProgressUser.password.confirmPassword = password
        this.evaluatePasswordStrength()
      } catch (error) {
        console.error('Error generating password with policy:', error)
        // Fallback to basic generation
        this.generateFallbackPassword()
      }
    },

    generateFallbackPassword() {
      const passwordLength = this.randomNumber(
        this.PASSWORD_LENGTH_MIN,
        this.PASSWORD_LENGTH_MAX
      )
      let password = ''
      for (let i = 0; i < passwordLength; i++) {
        const listIndex = this.randomNumber(0, this.CHARACTER_LISTS.length - 1)
        const charList = this.CHARACTER_LISTS[listIndex]
        const charIndex = this.randomNumber(0, charList.length - 1)
        password = password + charList.charAt(charIndex)
      }
      this.userCreationStore.inProgressUser.password.password = password
      this.userCreationStore.inProgressUser.password.confirmPassword = password
      this.evaluatePasswordStrength()
    },

    evaluatePasswordStrength() {
      const password = this.userCreationStore.inProgressUser.password.password

      if (!password) {
        this.strengthScore = 0
        this.strengthLabel = 'Weak'
        return
      }

      // Use tenant policy validation if available
      if (this.passwordPolicyStore && this.passwordPolicyStore.validatePassword) {
        const validationResult = this.passwordPolicyStore.validatePassword(password)

        // Check if validation result is valid
        if (validationResult && validationResult.requirements) {
          this.updateStrengthDisplay(validationResult)
          return
        }
      }

      // Fallback to basic strength calculation
      this.strengthScore = this.calculateBasicStrength()
      this.strengthLabel = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent'][
        this.strengthScore
      ]
    },

    updateStrengthDisplay(validationResult: any) {
      if (!validationResult || !validationResult.requirements) {
        // Fallback to basic scoring if validation result is invalid
        this.strengthScore = this.calculateBasicStrength()
        this.strengthLabel = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent'][
          this.strengthScore
        ]
        return
      }

      const metRequirements = validationResult.requirements.filter((req: any) => req.isMet).length
      const totalRequirements = validationResult.requirements.length

      if (totalRequirements === 0) {
        // Fallback to basic scoring if no policy is loaded
        this.strengthScore = this.calculateBasicStrength()
        this.strengthLabel = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent'][
          this.strengthScore
        ]
        return
      }

      this.strengthScore = Math.min(5, Math.ceil((metRequirements / totalRequirements) * 5))
      this.strengthLabel = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent'][
        this.strengthScore
      ]
    },

    calculateBasicStrength() {
      const password = this.userCreationStore.inProgressUser.password.password
      let score = 0

      if (password.length >= 8) score++
      if (/[A-Z]/.test(password)) score++
      if (/[a-z]/.test(password)) score++
      if (/\d/.test(password)) score++
      if (/[\W_]/.test(password)) score++

      return score
    },

    checkPasswordComplete() {

      if (this.userCreationStore.inProgressUser.password.passwordMethod === 'invite') {
        this.$emit('sectionComplete', true)
        return
      }

      const password = this.userCreationStore.inProgressUser.password.password
      const confirmPassword = this.userCreationStore.inProgressUser.password.confirmPassword

      // Basic validation: passwords must exist and match
      const basicValidation =
        this.userCreationStore.inProgressUser.password.passwordMethod === 'manual' &&
        password &&
        confirmPassword &&
        password === confirmPassword

      if (!basicValidation) {
        this.$emit('sectionComplete', false)
        return
      }

      // Policy validation: check if password meets tenant policy requirements
      let policyValidation = true
      try {
        if (this.passwordPolicyStore && this.passwordPolicyStore.isPasswordValid) {
          policyValidation = this.passwordPolicyStore.isPasswordValid(password)
        }
      } catch (error) {
        console.error('Error validating password with policy:', error)
        // Fall back to basic validation (policyValidation remains true)
      }

      const isComplete = basicValidation && policyValidation
      this.$emit('sectionComplete', isComplete)
    },

    validatePasswordForSubmission() {
      const password = this.userCreationStore.inProgressUser.password.password
      const confirmPassword = this.userCreationStore.inProgressUser.password.confirmPassword
      const passwordMethod = this.userCreationStore.inProgressUser.password.passwordMethod

      // If using invite method, no password validation needed
      if (passwordMethod === 'invite') {
        return { isValid: true, errors: [] }
      }

      const errors = []

      // Basic validation: passwords must exist and match
      if (!password || !confirmPassword) {
        errors.push('Password and confirm password are required')
      } else if (password !== confirmPassword) {
        errors.push('Passwords do not match')
      }

      // Policy validation if available
      try {
        if (this.passwordPolicyStore && this.passwordPolicyStore.isPasswordValid && password) {
          const isValidByPolicy = this.passwordPolicyStore.isPasswordValid(password)
          if (!isValidByPolicy) {
            // Get detailed validation errors if available
            if (this.passwordPolicyStore.validatePassword) {
              const validationResult = this.passwordPolicyStore.validatePassword(password)
              if (validationResult && validationResult.errors) {
                errors.push(...validationResult.errors)
              } else {
                errors.push('Password does not meet policy requirements')
              }
            } else {
              errors.push('Password does not meet policy requirements')
            }
          }
        }
      } catch (error) {
        console.error('Error validating password for submission:', error)
        // Don't add errors for policy validation failures - fall back to basic validation
      }

      return {
        isValid: errors.length === 0,
        errors: errors
      }
    },
  },
  watch: {
    'userCreationStore.inProgressUser.password.passwordMethod'(newVal) {
      if (newVal === 'invite') {
        this.userCreationStore.inProgressUser.password.password = ''
        this.userCreationStore.inProgressUser.password.confirmPassword = ''
        this.strengthScore = 0
        this.strengthLabel = 'Weak'
        this.showPassword = false
        this.showConfirmPassword = false
        this.userCreationStore.inProgressUser.password.requireChangeOnFirstLogin = false
        this.$emit('sectionComplete', true)
      }
      if (newVal === 'manual') {
        this.userCreationStore.inProgressUser.password.requireChangeOnFirstLogin = true
        this.checkPasswordComplete()
      }
      this.$emit('passwordMethodChange', newVal)
    },
    'userCreationStore.inProgressUser.password.password'() {
      if (this.userCreationStore.inProgressUser.password.passwordMethod === 'manual') {
        this.checkPasswordComplete()
      }
    },
    'userCreationStore.inProgressUser.password.confirmPassword'() {
      if (this.userCreationStore.inProgressUser.password.passwordMethod === 'manual') {
        this.checkPasswordComplete()
      }
    },
  },
  async mounted() {
    // Ensure password object is properly initialized
    if (!this.userCreationStore.inProgressUser.password) {
      this.userCreationStore.inProgressUser.password = {
        passwordMethod: 'invite',
        password: '',
        confirmPassword: '',
        requireChangeOnFirstLogin: false,
      }
    }

    // Initialize password method if not set
    if (!this.userCreationStore.inProgressUser.password.passwordMethod) {
      this.userCreationStore.inProgressUser.password.passwordMethod = 'invite'
    }

    // Load tenant password policy with error handling
    try {
      await this.passwordPolicyStore.fetchTenantPasswordConfig()
    } catch (error) {
      console.error('Failed to load password policy:', error)
      // Component will fall back to basic validation when policy is unavailable
    }

    this.$emit(
      'passwordMethodChange',
      this.userCreationStore.inProgressUser.password.passwordMethod
    )

    // Add a small delay to ensure proper initialization
    this.$nextTick(() => {
      this.checkPasswordComplete()
    })
  },
}
</script>

<style scoped>
h1 {
  margin-bottom: 8px;
  font-size: 20px;
  font-weight: 500;
  opacity: 0.8;
  font-family: 'poppins', sans-serif;
  margin-top: 0px;
}

.password-method {
  margin-bottom: 0;
}

.password-method p {
  margin-bottom: 25px;
  color: #212121;
  font-size: 16px;
  font-weight: 500;
}

.password-method ion-item {
  --min-height: 32px;
  align-items: center;
  gap: 15px;

  --border-width: 0;
  --inner-border-width: 0;
  --border-style: none;
  --border-color: transparent;
  border-bottom: none !important;
  box-shadow: none !important;
  --background: none !important;
  --background-activated: none !important;
  --background-focused: none !important;
  --background-hover: none !important;
  --ripple-color: none !important;
}

.password-method ion-radio,
ion-checkbox {
  margin-right: 15px !important;
}

.password-method ion-label {
  font-size: 14px;
  color: #333;
}

.password-fields {
  margin-top: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.password-fields ion-item {
  --background: transparent;
  --min-height: 44px;
  margin-bottom: 0;
  margin-top: 0;
  border-radius: 0;
  box-shadow: none;
  border: none;
  border-bottom: 1px solid #e0e0e0;
  padding: 0 0 0 0;
  --padding-start: 0px;
  --inner-padding-end: 0px;
  --highlight-height: 0;
  --highlight-color-focused: transparent;
  --border-color: transparent;
  --border-width: 0;
  --inner-border-width: 0;
  --border-radius: 0;
}

.password-fields ion-label {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 0;
  color: #222;
  display: flex;
  align-items: center;
  gap: 4px;
}

.password-fields ion-input {
  font-size: 15px;
  margin-top: 4px;
}

.password-note {
  color: #ff6b6b;
  font-size: 12px;
  margin-top: 4px;
  margin-bottom: 0;
  padding-left: 2px;
}

.basic-profile-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 16px 0 rgba(60, 60, 60, 0.12), 4px 0 16px 0 rgba(60, 60, 60, 0.08),
    0 0 0 1px #e0e0e0;
  padding: 20px;
  margin-bottom: 16px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

input.name-field {
  width: 100%;
  margin-top: 4px;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

input.name-field:focus {
  border-color: var(--ion-color-primary);
  outline: none;
}

.password-input-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.eye-btn {
  background: none;
  border: none;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
}

.required {
  color: red;
}

.password-strength-bar {
  display: flex;
  gap: 4px;
  margin: 8px 0 4px;
}

.strength-segment {
  flex: 1;
  height: 4px;
  background-color: #e0e0e0;
  border-radius: 2px;
}

.strength-segment.filled {
  background-color: #4caf50;
}

.password-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #666;
}

.generate-link {
  color: #1976d2;
  cursor: pointer;
  text-decoration: none; /* Removes underline */
}

.strength-label {
  font-weight: bold;
}

.password-requirements {
  margin-top: 12px;
  padding: 8px 0;
}

.requirement-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
}

.requirement-item.met {
  color: #4caf50;
}

.requirement-item.unmet {
  color: #f44336;
}

.requirement-item ion-icon {
  font-size: 14px;
}

/* Small screens (phones, < 768px) */

@media (max-width: 768px) {
  .password-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
