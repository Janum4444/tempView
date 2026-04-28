<template>
  <BaseModal :title="$t('editCallbackUrl')" @close="closeModal">
    <template #content>
      <div class="modal-content">
        <div class="content-wrapper">
          <div class="section-label">{{ $t('callbackUrl') }}</div>
          <ion-grid>
            <ion-row class="url-item-row">
              <ion-col size="12" class="url-input-col">
                <ion-input
                  v-model="editedUrl"
                  data-test="edit-url-input"
                  :placeholder="$t('enterCallbackUrl')"
                  class="url-input"
                  @keypress.enter="saveCallback"
                ></ion-input>
              </ion-col>
            </ion-row>
            <ion-row v-if="validationError" class="error-row">
              <ion-col>
                <span class="error-text">{{ validationError }}</span>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="footer-buttons">
        <TextButton :text="$t('cancel')" @click="closeModal" />
        <ion-button
          color="primary"
          @click="saveCallback"
          :disabled="!editedUrl || editedUrl === existingUrl.value"
          data-testid="save-button"
        >
          {{ $t('save') }}
        </ion-button>
      </div>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { IonButton, IonInput, IonCol, IonRow, IonGrid } from '@ionic/vue'
import { useApplicationStore } from '@/store/applications'
import { toastController } from '@ionic/vue'
import { modalController } from '@ionic/vue'
import { useI18n } from 'vue-i18n'
import BaseModal from '../BaseModal.vue'
import TextButton from '@/components/buttons/user/TextButton.vue'

const { t } = useI18n()

// Props
const props = defineProps({
  applicationId: {
    type: String,
    required: true,
  },
  existingUrl: {
    type: Object,
    required: true,
  },
  callbackUrls: {
    type: Array,
    required: true,
    default: () => [],
  }
})

// Emits
const emit = defineEmits(['close'])
const appStore = useApplicationStore()

// Reactive data
const editedUrl = ref('')
const validationError = ref('')

onMounted(() => {
  if (props.existingUrl && props.existingUrl.value) {
    editedUrl.value = props.existingUrl.value
  }
})

// Methods
const closeModal = () => {
  emit('close')
  modalController.dismiss()
}

const isValidUrl = (urlString) => {
  try {
    return Boolean(new URL(urlString));
  }
  catch(e){
    return false;
  }
}

const saveCallback = async () => {
  validationError.value = '';

  if (!editedUrl.value.trim()) {
    validationError.value = t('urlCannotBeEmpty', 'URL cannot be empty');
    return;
  }

  if (!isValidUrl(editedUrl.value.trim())) {
    validationError.value = t('invalidUrlFormat', 'Invalid URL format');
    return;
  }

  try {
    const updatedUrls = props.callbackUrls.map(urlObj => {
      if (urlObj.id === props.existingUrl.id) {
        return { ...urlObj, value: editedUrl.value.trim() };
      }
      return urlObj;
    });

    await appStore.createCallbackUrl(props.applicationId, updatedUrls)
    await appStore.getApplicationDetails(props.applicationId)
    showToast()
    closeModal()
  } catch (error) {
    console.error('Error Updating application:', error)
    validationError.value = t('thereWasAnError', 'There was an Error.');
  }
}

async function showToast() {
  const toast = await toastController.create({
    message: t('callbackSuccess', 'Callback URLs added successfully'),
    duration: 2000,
  })
  await toast.present()
}
</script>

<style scoped>
.modal-content {
  padding: 0;
}

.content-wrapper {
  background-color: #ffffff;
  border: 0.0625rem solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.05);
}

.section-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #333333;
  margin-bottom: 1rem;
  margin-left: 0.8rem;
}

.url-input {
  flex: 1;
  --padding-start: 0.75rem;
  --padding-end: 0.75rem;
  --padding-top: 0.625rem;
  --padding-bottom: 0.625rem;
  --border-radius: 0.375rem;
  --border-width: 0.0625rem;
  --border-color: #cccccc;
  border: 0.0625rem solid var(--border-color);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: #ffffff;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  ion-button {
    margin: 0;
  }
}

.url-item-row {
  align-items: center;
  margin-bottom: 0.625rem;
  --ion-grid-padding: 0;
  --ion-padding: 0;
}

.url-input-col {
  flex: 0 0 auto !important;
  width: 100% !important;
  max-width: 100% !important;
}

.error-row {
  margin-top: -0.25rem;
  margin-bottom: 0.5rem;
  margin-left: 0.8rem;
}

.error-text {
  color: var(--ion-color-danger, #eb445a);
  font-size: 0.75rem;
}
</style>
