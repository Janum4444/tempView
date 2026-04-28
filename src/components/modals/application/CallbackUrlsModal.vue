<template>
  <BaseModal :title="$t('addCallbackUrls')" @close="closeModal">
    <template #content>
      <div class="modal-content">
        <div class="content-wrapper">
          <div class="section-label">{{ $t('callbackUrls') }}</div>
          <!-- Existing URLs -->
          <ion-grid>
            <!-- Existing URLs -->
            <ion-row v-for="(url, index) in urls" :key="index" class="url-item-row">
              <ion-col size="11" class="url-input-col">
                <ion-input
                  :value="url"
                  @input="updateUrl(index, $event.target.value)"
                  :readonly="url !== ''"
                  :placeholder="$t('callbackUrl')"
                  class="url-input"
                  :class="{ readonly: url !== '' }"
                ></ion-input>
              </ion-col>
              <ion-col size="1" class="url-icon-col">
                <ion-button
                  fill="clear"
                  @click="removeUrl(index)"
                  class="url-icon-button"
                >
                  <ion-icon :icon="removeCircleOutline"></ion-icon>
                </ion-button>
              </ion-col>
            </ion-row>
            <!-- New URL Input -->
            <ion-row class="url-item-row">
              <ion-col size="11" class="url-input-col">
                <ion-input
                  v-model="newUrl"
                  data-test="new-url-input"
                  :placeholder="$t('enterCallbackUrl')"
                  class="url-input"
                  @keypress.enter="addUrl"
                ></ion-input>
              </ion-col>
              <ion-col size="1" class="url-icon-col">
                <ion-button fill="clear" @click="addUrl" class="url-icon-button">
                  <ion-icon :icon="addCircleOutline"></ion-icon>
                </ion-button>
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
          @click="updateCallbackUrls"
          :disabled="urls.length <= 0 && newUrl.length <= 0"
          data-testid="create-button"
        >
          {{ $t('createCallbacks') }}
        </ion-button>
      </div>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref } from 'vue'
import { IonButton, IonInput, IonIcon, IonCol, IonRow, IonGrid } from '@ionic/vue'
import { removeCircleOutline, addCircleOutline } from 'ionicons/icons'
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
    default: false,
    required: true,
  },
  existingUrls: {
    type: Array,
    default: () => [],
    required: false,
  },
})

// Emits
const emit = defineEmits(['close'])
const appStore = useApplicationStore()

// Reactive data
const urls = ref([])
const newUrl = ref('')

// Methods
const closeModal = () => {
  emit('close')
  modalController.dismiss()
}

const updateUrl = (index, value) => {
  urls.value[index] = value
}

const removeUrl = (index) => {
  urls.value.splice(index, 1)
}

const addUrl = () => {
  if (newUrl.value.trim()) {
    urls.value.push(newUrl.value.trim())
    newUrl.value = ''
  }
}

const updateCallbackUrls = async () => {
  try {
    const allIds = props.existingUrls?.map((obj) => obj.id)
    const maximumIdValue = allIds?.length ? Math.max(...allIds) + 1 : 1
    let updatedUrlsWithIds = urls.value.map((obj, index) => {
      return {
        id: maximumIdValue + index,
        value: obj,
      }
    })

    if (newUrl.value.length > 0) {
      updatedUrlsWithIds.push({
        id: maximumIdValue,
        value: newUrl.value,
      })
    }
    const allUrls =
      allIds?.length > 0
        ? [...props.existingUrls, ...updatedUrlsWithIds]
        : [...updatedUrlsWithIds]
    await appStore.createCallbackUrl(props.applicationId, allUrls)
    await appStore.getApplicationDetails(props.applicationId)
    showToast()
  } catch (error) {
    console.error('Error Updating application:', error)
  }
  closeModal()
}

async function showToast() {
  const toast = await toastController.create({
    message: t('callbackSuccess'),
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

.url-input.readonly {
  background: #f9f9f9;
  pointer-events: none;
}

.url-icon-button {
  --padding-start: 0;
  --padding-end: 0;
  --icon-size: 1.125rem;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.url-icon-col {
  display: flex;
  justify-content: center;
  align-items: center;
}

.url-icon-button ion-icon {
  font-size: 1.5rem;
  color: var(--ion-color-primary);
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

.url-icon-col {
  flex: 0 0 auto !important;
  width: 10% !important;
  max-width: 100% !important;
}

.url-input-col {
  flex: 0 0 auto !important;
  width: 90% !important;
  max-width: 100% !important;
}
</style>
