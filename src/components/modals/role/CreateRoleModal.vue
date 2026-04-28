<template>
  <StepperModalHeader
    :title="$t('createRole')"
    :steps="steps"
    :currentStep="currentStep"
    @close="closeModal"
  />
  <ion-content>
    <ion-grid>
      <ion-row class="row">
        <ion-col size="8" size-md="2.25" size-lg="2.25" class="row-col">
          <ion-card class="pading-24-inline">
            <ion-card-title class="padding-bottom-24">{{ $t('details') }}</ion-card-title>
            <ion-card-content class="ion-padding-top">
              <div class="detail-main-container stretch-card">
                <div>
                  <ion-label for="" class="required">{{ $t('roleName') }}</ion-label>
                  <input type="text" v-only-letters v-model="roleName" />
                  <p v-if="roleNameError" class="error">{{ $t('required') }}</p>
                </div>
                <div>
                  <ion-label for="">{{ $t('description') }}</ion-label>
                  <textarea
                    type="text"
                    v-only-letters
                    v-model="roleDescription"
                    maxlength="250"
                  />
                  <div class="character-counter">{{ roleDescription.length }}/250</div>
                </div>
              </div>
            </ion-card-content>
          </ion-card>
        </ion-col>

        <ion-col class="row-col" size="8" size-md="5.50" size-lg="5.50">
          <ion-card class="pading-24-inline">
            <keep-alive>
              <RoleApplications
                v-if="currentStep === profileStepperStep.START"
                @appSelected="handleNextstatus"
                @applicationSelected="handleApplicationSelected"
              />
            </keep-alive>
            <keep-alive>
              <RolePermissions
                v-if="currentStep === profileStepperStep.APPLICATIONS"
                @appSelected="handleNextstatus"
              />
            </keep-alive>
            <keep-alive>
              <RoleGroupOrg
                v-if="currentStep === profileStepperStep.REVIEW"
                @selection-status="handleSelectionStatus"
              />
            </keep-alive>
          </ion-card>
        </ion-col>
      </ion-row>
    </ion-grid>
  </ion-content>

  <!-- Modal Footer -->
  <ion-footer>
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }} </ion-button>
        </div>
        <div class="modal-buttons-right">
          <div v-tooltip="$t('selectAtleastOneGroupOrg')">
            <ion-button
              fill="outline"
              color="primary"
              @click="closeModal"
              :disabled="
                currentStep === steps.length ? !selectionMade : !isFirstStepValid
              "
              v-if="currentStep === profileStepperStep.REVIEW"
              >{{
                currentStep === steps.length ? $t('saveClose') : $t('back')
              }}</ion-button
            >
          </div>
          <div v-tooltip="validationMessage">
            <ion-button
              color="primary"
              @click="handleNext"
              :disabled="
                currentStep === steps.length ? !selectionMade : !isFirstStepValid
              "
            >
              {{
                currentStep === steps.length
                  ? $t('assignNow')
                  : currentStep === profileStepperStep.START
                  ? $t('continueToPermissions')
                  : $t('next')
              }}</ion-button
            >
          </div>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script>
import { IonToolbar, IonContent, IonButton, IonIcon, IonFooter } from '@ionic/vue'
import { closeOutline, alertCircleOutline } from 'ionicons/icons'

import StepperModalHeader from '@/components/shared/StepperModalHeader.vue'
import { modalController, toastController } from '@ionic/vue'
import { useUsersStore } from '@/store/users'
import { mapStores } from 'pinia'
import { ProfileStepperStep } from '@/common/ProfileStepperStep'
import RoleApplications from './RoleApplications.vue'
import RolePermissions from './RolePermissions.vue'
import RoleGroupOrg from './RoleGroupOrg.vue'
import { useRolesStore } from '@/store/roles'
import { useAppStore } from '@/store/app'
import DOMPurify from 'dompurify'

export default {
  name: 'CreateUserModal',
  components: {
    IonButton,
    IonIcon,
    StepperModalHeader,
    RoleApplications,
    RolePermissions,
    RoleGroupOrg,
  },

  data() {
    return {
      isModalOpen: false,
      currentStep: ProfileStepperStep.START,
      steps: [
        { label: this.$t('roleNameApplication') },
        { label: this.$t('permissions') },
        { label: this.$t('applyGroupsOrgs') },
      ],
      closeOutline,
      alertCircleOutline,
      selectionMade: false,
      nextStatus: false,
      roleName: '',
      roleNameError: false,
      roleDescription: '',
      hasError: false,
      selectedApplication: null,
    }
  },
  methods: {
    async closeModal() {
      await modalController.dismiss()
    },
    handleNextstatus(nextStatus) {
      this.nextStatus = nextStatus
    },
    handleApplicationSelected(application) {
      this.selectedApplication = application
    },
    async handleNext() {
      if (this.currentStep < ProfileStepperStep.REVIEW) {
        this.currentStep++
        this.nextStatus = false
      } else {
        this.submit()
        if (!this.hasError) {
          this.showSuccessToast()
          const roleInput = {
            input: {
              name: DOMPurify.sanitize(this.roleName),
              displayName: DOMPurify.sanitize(this.roleName),
              description: DOMPurify.sanitize(this.roleDescription),
              applicationId: this.selectedApplication?.id,
            },
          }
          await this.rolesStore.createRole(roleInput)
          this.closeModal()
        } else {
          this.showErrorToast()
          this.hasError = false
        }
      }
    },
    handleSelectionStatus(isSelected) {
      this.selectionMade = isSelected
    },
    submit() {
      if (this.roleName === '') {
        this.hasError = true
        this.roleNameError = true
      } else {
        this.roleNameError = false
      }
    },
    async showSuccessToast() {
      const toast = await toastController.create({
        message: this.$t('yourRequestHasBeenProcessed'),
        duration: 3000,
      })
      await toast.present()
    },
    async showErrorToast() {
      const toast = await toastController.create({
        message: this.$t('thereWasAnError'),
        duration: 3000,
      })
      await toast.present()
    },
  },
  computed: {
    ...mapStores(useUsersStore),
    ...mapStores(useRolesStore),
    ...mapStores(useAppStore),
    profileStepperStep() {
      return ProfileStepperStep
    },
    isFirstStepValid() {
      // For the first step, require both role name and application selection
      if (this.currentStep === this.profileStepperStep.START) {
        return this.roleName.trim() !== '' && this.nextStatus
      }
      // For other steps, use the existing nextStatus logic
      return this.nextStatus
    },
    validationMessage() {
      if (this.currentStep === this.steps.length) {
        if (!this.selectionMade) {
          return this.$t('selectAtleastOneGroupOrg')
        }
        return ''
      }
      if (!this.isFirstStepValid) {
        if (this.currentStep === this.profileStepperStep.START) {
          if (this.roleName.trim() === '' && !this.nextStatus) {
            return this.$t('roleNameAndApplicationRequired')
          } else if (this.roleName.trim() === '') {
            return this.$t('roleNameRequired')
          } else if (!this.nextStatus) {
            return this.$t('pleaseSelectApplication')
          }
        }
        if (this.currentStep === this.profileStepperStep.APPLICATIONS) {
          return this.$t('selectAtleastOne')
        }
        return ''
      }
      return ''
    },
  },
}
</script>

<style scoped lang="scss">
.detail-main-container {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.25rem 0px;
  input,
  textarea {
    width: 100%;
  }
  textarea {
    resize: none;
    min-height: 2.5rem;
    height: 10rem;
  }
}
ion-card-title {
  font-size: 1.2rem;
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

.character-counter {
  text-align: right;
  font-size: 0.75rem;
  color: #757575;
  margin-top: 0.25rem;
}

.row {
  gap: 2rem;
  .row-col {
    flex: 1 1 auto !important;
    max-width: unset !important;
  }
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
</style>
