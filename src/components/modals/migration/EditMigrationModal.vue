<template>
  <ion-header>
    <ion-toolbar>
      <div class="modal-header-flex">
        <ion-title class="modal-title">
          {{ mode === 'create' ? $t('createMigrationRequest') : $t('editMigration') }}
        </ion-title>
      </div>
      <ion-icon
        :icon="closeOutline"
        @click="closeModal"
        class="close-btn"
        role="button"
        slot="end"
        data-testid="close-modal"
      ></ion-icon>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding split-modal-content">
    <!-- for each field in fields add the correct label and type - toggle/select or text-->
    <template v-for="field in fields" :key="field.field">
      <div v-if="field.type === 'text'" :class="{ isInline: isInline(field) }">
        <ion-label :for="field.field" :class="{ required: field.required }">{{
          field.label
        }}</ion-label>
        <input
          :id="field.field"
          type="text"
          v-model="field.value"
          :disabled="mode === 'modify' && field.readOnly"
          :required="field.required"
        />
      </div>
      <div v-else-if="field.type === 'toggle'" :class="{ isInline: isInline(field) }">
        <ion-label :for="field.field" :class="{ required: field.required }">{{
          field.label
        }}</ion-label>
        <ion-toggle
          :id="field.field"
          :checked="field.value as boolean"
          :disabled="mode === 'modify' && field.readOnly"
          @ionChange="(e) => (field.value = e.detail.checked)"
        />
      </div>
      <div v-else-if="field.type === 'select'" :class="{ isInline: isInline(field) }">
        <ion-label :for="field.field" :class="{ required: field.required }">{{
          field.label
        }}</ion-label>
        <select
          :id="field.field"
          v-model="field.value"
          :disabled="mode === 'modify' && field.readOnly"
          :required="field.required"
        >
          <option
            v-for="option in field.options"
            :key="option?.label"
            :value="option?.value"
          >
            {{ option?.label }}
          </option>
        </select>
      </div>
      <div v-else-if="field.type === 'date'" :class="{ isInline: isInline(field) }">
        <ion-label :for="field.field" :class="{ required: field.required }">{{
          field.label
        }}</ion-label>
        <input
          type="date"
          :id="field.field"
          v-model="field.value"
          :disabled="mode === 'modify' && field.readOnly"
        />
      </div>
    </template>
  </ion-content>

  <!-- Modal Footer -->
  <ion-footer>
    <ion-toolbar>
      <div class="modal-buttons">
        <div class="modal-buttons-left">
          <ion-button fill="clear" @click="closeModal">{{ $t('cancel') }}</ion-button>
        </div>
        <div class="modal-buttons-right">
          <ion-button
            color="primary"
            @click="submit"
            :disabled="isDisabled"
            data-testid="submit-button"
          >
            {{ $t('submit') }}
          </ion-button>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script setup lang="ts">
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonButton,
  IonIcon,
  IonFooter,
  IonTitle,
  IonGrid,
  modalController,
  alertController,
  IonToggle,
  IonLabel,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import { useAppStore } from '@/store/app'
import { useApplicationStore } from '@/store/applications'
import { useJitStore } from '@/store/jit'
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/store/auth'
import i18n from '@/locale/i18n'
import { Migration, MigrationInput } from '@/common/types'

const t = i18n.global.t
const authStore = useAuthStore()
const appStore = useAppStore()
const applicationStore = useApplicationStore()
const jitStore = useJitStore()

interface Option {
  label: string
  value: string | number | boolean
}

const props = defineProps({
  mode: {
    type: String,
    required: true,
    validator: (value: string) => ['create', 'modify'].includes(value),
    default: 'create',
  },
  migration: {
    type: {} as () => Migration | null,
    required: false,
  },
})
interface Field {
  field: string
  label: string
  type: 'text' | 'toggle' | 'select' | 'date'
  required: boolean
  readOnly: boolean
  value: string | number | boolean
  options?: Option[]
}

const fields = ref<Field[]>([
  {
    field: 'name',
    label: t('name'),
    type: 'text',
    required: true,
    readOnly: true,
    value: '',
  },
  {
    field: 'asureIdentityEnabled',
    label: t('asureIdentityEnabled'),
    type: 'toggle',
    required: false,
    readOnly: false,
    value: false,
  },
  {
    field: 'externalClientApplicationId',
    label: t('application'),
    type: 'select',
    required: true,
    readOnly: true,
    value: '',
    options: [{ label: t('selectAnApplication'), value: '' }] as Option[],
  },
  {
    field: 'migrationEnabled',
    label: t('migrationEnabled'),
    type: 'toggle',
    required: false,
    readOnly: false,
    value: false,
  },
  {
    field: 'nativeLoginCount',
    label: t('loginCount'),
    type: 'select',
    required: false,
    readOnly: false,
    value: 5,
    options: [
      { label: '5', value: 5 },
      { label: '10', value: 10 },
      { label: '25', value: 25 },
      { label: '50', value: 50 },
    ],
  },
  {
    field: 'jitStartDate',
    label: t('startDate'),
    type: 'date',
    required: true,
    readOnly: false,
    value: '',
  },
  {
    field: 'jitTerminationDate',
    label: t('endDate'),
    type: 'date',
    required: true,
    readOnly: false,
    value: '',
  },
  {
    field: 'originUri',
    label: t('originUri'),
    type: 'text',
    required: true,
    readOnly: true,
    value: '',
  },
  {
    field: 'tenantId',
    label: t('tenantId'),
    type: 'text',
    required: true,
    readOnly: true,
    value: '',
  },
])
const closeModal = async () => {
  await modalController.dismiss()
}
const submit = async () => {
  appStore.setLoading(true)
  const selectedApplicationName = fields.value
    .find((f) => f.field === 'externalClientApplicationId')
    ?.options?.find(
      (opt) =>
        opt.value ===
        fields.value.find((f) => f.field === 'externalClientApplicationId')?.value
    )?.label

  // create and modify migration logic here
  const migrationInput: MigrationInput = {
    name: fields.value.find((f) => f.field === 'name')?.value as string,
    externalClientApplicationId: fields.value.find(
      (f) => f.field === 'externalClientApplicationId'
    )?.value as string,
    externalClientApplicationName: selectedApplicationName as string,
    migrationEnabled: fields.value.find((f) => f.field === 'migrationEnabled')
      ?.value as boolean,
    asureIdentityEnabled: fields.value.find((f) => f.field === 'asureIdentityEnabled')
      ?.value as boolean,
    nativeLoginCount: fields.value.find((f) => f.field === 'nativeLoginCount')
      ?.value as number,
    jitStartDate: fields.value.find((f) => f.field === 'jitStartDate')?.value as string,
    jitTerminationDate: fields.value.find((f) => f.field === 'jitTerminationDate')
      ?.value as string,
    originUri: fields.value.find((f) => f.field === 'originUri')?.value as string,
    tenantCompanyId: fields.value.find((f) => f.field === 'tenantId')?.value as string,
    tenantId: fields.value.find((f) => f.field === 'tenantId')?.value as string,
  }
  // if mode is create then call createMigration otherwise call modifyMigration
  if (props.mode === 'create') {
    const checkOriginUri = await jitStore.checkOriginUriExists(
      fields.value.find((f) => f.field === 'originUri')?.value as string,
      fields.value.find((f) => f.field === 'externalClientApplicationId')
        ?.value as string,
      fields.value.find((f) => f.field === 'tenantId')?.value as string
    )
    if (checkOriginUri) {
      appStore.setLoading(false)
      const alertMessage = await alertController.create({
        message: t('originUriExists'),
        buttons: [
          {
            text: t('ok'),
            role: 'cancel',
            handler: () => {
              // close alert and do not continue
              return
            },
          },
        ],
      })
      await alertMessage.present()
      return // Terminate function and stay in modal
    }
    try {
      const response = await jitStore.createMigration(migrationInput)
      appStore.setLoading(false)
      // is there an error?
      const alertMessage = await alertController.create({
        message: response.id ? t('migrationCreationSuccessful') : response.message,
        buttons: [
          {
            text: t('ok'),
            role: 'cancel',
            handler: () => {
              closeModal()
            },
          },
        ],
      })
      await alertMessage.present()
    } catch (error) {
      appStore.setLoading(false)
      const alertMessage = await alertController.create({
        message: (error as Error).message || t('anErrorOccurred'),
        buttons: [
          {
            text: t('ok'),
            role: 'cancel',
            handler: () => {
              // close alert and do not continue
              return
            },
          },
        ],
      })
      await alertMessage.present()
      return
    }
    appStore.setLoading(false)
  } else if (props.mode === 'modify' && props.migration) {
    try {
      const response = await jitStore.updateMigration(props.migration?.id, migrationInput)
      appStore.setLoading(false)
      const alertMessage = await alertController.create({
        message: response.message,
        buttons: [
          {
            text: t('ok'),
            role: 'cancel',
            handler: () => {
              closeModal()
            },
          },
        ],
      })
      await alertMessage.present()
    } catch (error) {
      appStore.setLoading(false)
      const alertMessage = await alertController.create({
        message: (error as Error).message || t('anErrorOccurred'),
        buttons: [
          {
            text: t('ok'),
            role: 'cancel',
            handler: () => {
              // close alert and do not continue
              return
            },
          },
        ],
      })
      await alertMessage.present()
      return
    }
    appStore.setLoading(false)
  }
}
const isDisabled = computed(() => {
  return fields.value.some((field) => field.required && !field.value)
})
const isInline = (field: Field) => {
  // nativeLoginCount, startDate and endDate are inline
  return ['nativeLoginCount', 'jitStartDate', 'jitTerminationDate'].includes(field.field)
}
const formatDateForInput = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  // Adjust for timezone offset to ensure the correct date is displayed
  const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000)
  const year = adjustedDate.getFullYear()
  const month = String(adjustedDate.getMonth() + 1).padStart(2, '0')
  const day = String(adjustedDate.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
onMounted(async () => {
  appStore.setLoading(true)
  // if no applications then fetch them
  if (jitStore.getMigrationApplications.length === 0) {
    await jitStore.fetchJitApplications()
  }
  if (applicationStore.getApplications.length === 0) {
    const userContextRoles = authStore.getUserContextRoles
    await applicationStore.fetchApplications(userContextRoles)
  }
  appStore.setLoading(false)

  // populate application options
  const appOptions = jitStore.getMigrationApplications.map((app) => ({
    label: app.externalClientApplicationName,
    value: app.externalClientApplicationId,
  }))
  // filter out any applications in appOptions that are not in applicationStore.getApplications matching on app.clientId and application.externalClientApplicationId
  const filteredAppOptions = appOptions.filter((appOption) =>
    applicationStore.getApplications.some(
      (application) => application.clientId === appOption.value
    )
  )
  // use filteredAppOptions instead of appOptions

  const appField = fields.value.find((f) => f.field === 'externalClientApplicationId')
  if (appField) {
    appField.options = [
      { label: t('selectAnApplication'), value: '' },
      ...filteredAppOptions,
    ]
  }
  // if mode is modify and migration prop is passed then populate fields with migration data
  if (props.mode === 'modify' && props.migration) {
    fields.value.forEach((field) => {
      if (props.migration[field.field] !== undefined) {
        field.value = props.migration[field.field]
      }
    })
    // for nativeLoginCount if the number doesn't exist in the dropdown options then add it
    const loginCountField = fields.value.find((f) => f.field === 'nativeLoginCount')
    if (
      loginCountField &&
      !loginCountField.options?.some(
        (opt) => opt.value === props.migration?.nativeLoginCount
      )
    ) {
      loginCountField.options?.push({
        label: String(props.migration?.nativeLoginCount),
        value: props.migration?.nativeLoginCount,
      })
      // and set select to this value
      loginCountField.value = props.migration?.nativeLoginCount as number
    }
  }

  // Format date fields for input compatibility
  fields.value.forEach((field) => {
    if (field.type === 'date' && field.value) {
      field.value = formatDateForInput(field.value)
    }
  })
})
defineExpose({
  closeModal,
  submit,
})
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

@media (max-width: 1024px) {
  .modal-content {
    flex-direction: column;
    gap: 1.5rem;
    padding: 0 1rem;
  }
}
ion-header ion-toolbar ion-icon {
  font-size: 1.5rem;
  padding: 0.25rem;
  cursor: pointer;
}
ion-label {
  display: block;
  margin-bottom: 0.5rem;
}
input[type='text'],
input[type='date'] {
  width: 100%;
  display: block;
}
div.isInline {
  display: inline-block;
  width: calc(33% - 1rem);
  margin-right: 1rem;
}
div.isInline:last-child {
  margin-right: 0;
}
ion-content > div {
  margin-bottom: 0.5rem;
}
select[disabled],
input[disabled] {
  opacity: 0.5;
  pointer-events: none;
  background-color: #dddddd;
}
</style>
