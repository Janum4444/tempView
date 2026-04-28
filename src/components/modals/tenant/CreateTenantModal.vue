<template>
  <ion-page>
    <StepperModalHeader
      :title="$t('createTenant')"
      :steps="steps"
      :currentStep="currentStep"
      @close="closeModal"
    />
    <ion-content class="ion-padding">
      <div v-if="currentStep === 1">
        <div class="modal-content">
          <TenantDetailsForm
            ref="tenantForm"
            @update:formData="handleFormUpdate"
            @update:validationStatus="handleValidationUpdate"
          />
        </div>
      </div>
      <div class="ion-padding" v-if="currentStep === 2">
        <div class="modal-content">
          <TenantApplicationForm :applications="applications" :onChecked="onChecked" />
        </div>
      </div>
      <div class="ion-padding" v-if="currentStep === 3">
        <div class="modal-content">
          <div class="tenant-details-card">
            <!-- Tenant Details Header -->
            <h2 class="form-title">{{ $t('virtualTenants') }}</h2>
            <!-- Search and Add Button Row -->
          </div>
        </div>
      </div>
    </ion-content>

    <ion-footer>
      <ion-toolbar>
        <div class="modal-buttons">
          <div class="modal-buttons-left">
            <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }}</ion-button>
          </div>
          <div class="modal-buttons-right">
            <ion-button
              class="lowercase-btn my-outline-button"
              :disabled="currentStep === 1"
              @click="onBack"
              fill="outline"
              >{{ $t('back') }}</ion-button
            >
            <ion-button
              class="lowercase-btn my-custom-button long-width-btn"
              v-if="currentStep <= 2"
              @click="handleNext"
              data-test="next-button-step-1"
            >
              {{
                currentStep === 1 ? $t('addApplications') : $t('addVirtualTenants')
              }}</ion-button
            >
            <ion-button
              class="lowercase-btn my-custom-button long-width-btn"
              v-if="currentStep === 3"
              @click="handleSaveAndClose"
              data-test="next-button-step-2"
              >{{ $t('saveAndClose') }}</ion-button
            >
          </div>
        </div>
      </ion-toolbar>
    </ion-footer>
    <ion-toast
      :is-open="errorToast.isOpen"
      :message="errorToast.message"
      color="danger"
      duration="3000"
      position="bottom"
      @didDismiss="errorToast.isOpen = false"
    />
  </ion-page>
</template>

<script setup lang="ts">
import StepperModalHeader from '@/components/shared/StepperModalHeader.vue'
import { IonToast } from '@ionic/vue'

import { computed, onMounted, reactive, ref } from 'vue'
import {
  IonPage,
  IonToolbar,
  IonContent,
  IonButton,
  IonFooter,
  IonIcon,
} from '@ionic/vue'
import { useI18n } from 'vue-i18n'
import { searchOutline } from 'ionicons/icons'
import { defineEmits } from 'vue'
import { TenantForm, useTenantsStore } from '@/store/tenants'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import { useApplicationStore } from '@/store/applications'
import { modalController } from '@ionic/vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import TenantDetailsForm from '@/components/tenant/TenantDetailsForm.vue'
import TenantApplicationForm from '@/components/tenant/TenantApplicationForm.vue'
const { t } = useI18n()
const emit = defineEmits(['close'])
const tenantStore = useTenantsStore()
const applicationStore = useApplicationStore()
const router = useRouter()
const tenantForm = ref()
const currentStep = ref(1)
const searchQuery = ref('')
const applications = ref([...applicationStore.getApplications])
const applicationsSelected = ref([])
let isValid = ref()
const formData = ref<TenantForm>({
  name: '',
  displayName: '',
  notificationName: '',
  emailSenderAddress: '',
  cognitoUserpoolId: '',
  subdomain: '',
  primaryColor: '',
  secondaryColor: '',
  logoUrl: '',
})
const isFormValid = ref(false)

const steps = [
  { label: t('details') },
  { label: t('applications') },
  { label: t('virtualTenants') },
]

const errorToast = reactive({
  isOpen: false,
  message: '',
})

function showError(message: string) {
  errorToast.message = message
  errorToast.isOpen = true
}

onMounted(async () => {
  if (!applicationStore.applications.length) {
    const authStore = useAuthStore()
    await applicationStore.fetchApplications(authStore.getUserContextRoles)
  }
  applications.value = [...applicationStore.getApplications]

  applicationsSelected.value = getSelectedApplications()
})

const isSelected = (id: number): boolean => {
  return applications.value.some((app) => app.added && app.id == id)
}

async function closeModal() {
  await modalController.dismiss()
  currentStep.value = 1
}

function onChecked(id: number, checked: boolean) {
  const app = applications.value.find((app) => app.id === id)
  if (app) app.added = checked
}

function handleNext() {
  if (currentStep.value == 1) {
    isValid = tenantForm.value?.validateAllFields()
    if (!isValid) return
  }
  if (currentStep.value === 2) {
    const selectedapplications = getSelectedApplications()
    if (selectedapplications.length === 0) {
      showError(t('selectOneApplication'))
      return
    }
    tenantStore.setSelectedApplications(selectedapplications)
  }
  if (currentStep.value < 3) {
    currentStep.value++
  } else {
    closeModal()
  }
}

function onBack() {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const getSelectedApplications = () => {
  return applications.value.filter((app) => app.added)
}

async function handleSaveAndClose() {
  if (isValid) {
    const input = {
      ...formData.value,
      applications: tenantStore.selectedApplications.map((app) => app.id),
    }
    const createdTeannt = await tenantStore.createTenant(input)
    router.push({ name: 'TenantDetail', query: { tenantId: createdTeannt.tenantId } })
    closeModal()
  } else {

  }
}

function handleFormUpdate(data) {
  formData.value = data
}

function handleValidationUpdate(isValid) {
  isFormValid.value = isValid
}
</script>

<style scoped>
.modal-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  gap: 0.5rem;
  width: 100%;
}

.modal-buttons-left,
.modal-buttons-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.lowercase-btn {
  text-transform: capitalize;
}

.my-custom-button {
  --background: #006c93;
}

.my-outline-button {
  --color: #006c93;
  --border-color: #006c93;
  --background: transparent;
}

.ion-padding {
  padding: 1rem;
}

.modal-content {
  font-size: 0.8125rem;
  border-radius: 0.5rem;
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.05);
  padding: 1.25rem;
  margin: 0.75rem auto;
}

.tenant-details-card {
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.05);
}

.form-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: #1a1a1a;
}

.search-container {
  margin-bottom: 1.5rem;
}

.search-item {
  max-width: 18.75rem;
  border-radius: 0.375rem;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  background-color: white;
}

.search-icon {
  color: #9ca3af;
  font-size: 1.125rem;
  margin-right: 0.5rem;
}

.search-input-box {
  border: none;
  outline: none;
  flex: 1;
  font-size: 0.875rem;
  background-color: transparent;
}

.app-box {
  padding: 0.5rem;
}

ion-button {
  --font-size: 0.8125rem;
  height: 2.125rem;
  --padding-top: 0.25rem;
  --padding-bottom: 0.25rem;
  --padding-start: 0.75rem;
  --padding-end: 0.75rem;
  --border-radius: 0.25rem;
}

ion-content {
  --padding-start: 0 !important;
  --padding-end: 0 !important;
  --padding-top: 0 !important;
  --padding-bottom: 0 !important;
}
</style>
