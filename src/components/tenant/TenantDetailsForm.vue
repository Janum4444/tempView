<template>
    <ion-card>
        <ion-card-header>
            <ion-card-title>{{ t("tenantDetails.subTitle") }}</ion-card-title>
        </ion-card-header>
        <ion-card-content>
            <div class="grid-container">
                <div class="form-group" v-for="(field, index) in filteredFields" :key="index">
                    <label :for="field.model">
                        {{ field.label }}
                        <ion-text v-if="field.required" color="danger">*</ion-text>
                    </label>
                    <ion-input :id="field.model" v-model="tenant[field.model]" :type="(field.type || 'text') as any"
                        :readonly="isFieldReadonly(field)" :disabled="isFieldReadonly(field)" fill="outline" class="white-input"
                        :class="{ 'ion-invalid': !validations[field.model]?.isValid }"
                        @ionInput="field.required ? validateField(field.model) : null"
                        @ionBlur="field.required ? validateField(field.model) : null" />
                    <ion-text v-if="!validations[field.model]?.isValid" color="danger" class="error-message">
                        {{ validations[field.model]?.message }} </ion-text>
                </div>
            </div>
            <div class="upload-section">
                <p><strong>{{t('tenantDetails.logo')}}</strong> </p>
                <p class="ion-text-wrap">
                    {{t('tenantDetails.tenantUpload')}}
                </p>
                <div class="upload-box" @click="triggerFileInput">
                    <p class="upload-section-image">
                        {{t('tenantDetails.logo')}}
                        <ion-icon :icon="cloudUploadOutline" size="small" color="primary"></ion-icon>
                    </p>
                    <p>{{ t('tenantDetails.imageUpload') }}</p>
                    <input class="file-input" type="file" ref="fileInput" @change="handleFileUpload"
                        accept="image/png, image/jpeg" />
                </div>
            </div>
        </ion-card-content>
    </ion-card>
</template>

<script setup lang="ts">
import { TenantForm } from '@/store/tenants';
import {
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonText,
    IonIcon,
} from '@ionic/vue'
import { cloudUploadOutline } from 'ionicons/icons';
import { ref, watch, computed } from 'vue'
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
    initialData: {
        type: Object as () => TenantForm,
        default: () => ({
            name: '',
            displayName: '',
            notificationName: '',
            emailSenderAddress: '',
            cognitoUserpoolId: '',
            subdomain: '',
            primaryColor: '',
            secondaryColor: '',
            logoUrl: ''
        })
    },
    mode: {
        default: "create",
        type: String
    }
})

const emit = defineEmits(['update:formData', 'update:validationStatus']);

const tenant = ref({...props.initialData});
const logoFile = ref(props.initialData.logoUrl || null);

const validations = ref({
    name: { isValid: true, message: '' },
    displayName: { isValid: true, message: '' },
    notificationName: { isValid: true, message: '' },
    emailSenderAddress: { isValid: true, message: '' },
    subdomain: { isValid: true, message: '' },
});

const fields = [
    { label: t("tenantDetails.name"), model: 'name', required: true },
    { label: t("tenantDetails.DisplayName"), model: 'displayName', required: true },
    { label: t("tenantDetails.notification"), model: 'notificationName', required: true },
    { label: t("tenantDetails.emailSenderAddress"), model: 'emailSenderAddress', type: 'email', required: true },
    { label: t("tenantDetails.congito"), model: 'cognitoUserpoolId' },
    { label: t("tenantDetails.subdomain"), model: 'subdomain', required: true },
    { label: t("tenantDetails.primaryColor"), model: 'primaryColor' },
    { label: t("tenantDetails.secondaryColor"), model: 'secondaryColor' },
]

const filteredFields = computed(() => {
    return fields;
});

const isFieldReadonly = (field) => {
    if (props.mode === 'edit') {
        // Only emailSenderAddress and logo (handled separately) are editable in edit mode
        return (field.model !== 'emailSenderAddress' && field.model !== 'displayName' && field.model !== 'subdomain');
    }
    // In create mode, cognitoUserpoolId is readonly if we follow existing logic
    if (field.model === 'cognitoUserpoolId') return true;
    return field.readonly || false;
};

const fileInput = ref(null)

const validateField = (fieldName) => {
    const field = fields.find(f => f.model === fieldName);
    if (field && field.required) {
        if (!tenant.value[fieldName]) {
            validations.value[fieldName] = { isValid: false, message: `${field.label} is required.` };
            return false;
        } else if (fieldName === 'emailSenderAddress' && !/\S+@\S+\.\S+/.test(tenant.value[fieldName])) {
            validations.value[fieldName] = { isValid: false, message: 'Please enter a valid email address.' };
            return false;
        }
    }
    validations.value[fieldName] = { isValid: true, message: '' };
    return true;
};

const validateAllFields = () => {
    let allValid = true;
    fields.forEach(field => {
        if (field.required) {
            if (!validateField(field.model)) {
                allValid = false;
            }
        }
    });
    emit('update:validationStatus', allValid);
    return allValid;
};

function triggerFileInput() {
    fileInput.value?.click()
}

function handleFileUpload(event) {
    const file = event.target.files[0]
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg')) {
        logoFile.value = file;
        tenant.value.logoUrl = URL.createObjectURL(file);
    } else {
        if (event.target) {
            event.target.value = ''
        }
        logoFile.value = null;
        tenant.value.logoUrl = '';
    }
}

watch(() => props.initialData, (newVal) => {
    if (newVal) {
        tenant.value = { ...newVal };
        logoFile.value = newVal.logoUrl || null;
    }
}, { deep: true, immediate: true });

// Watch for changes in tenant data and emit updates
watch(tenant, (newValue) => {
    emit('update:formData', {
        ...newValue,
        logoFile: logoFile.value ? logoFile.value : null
    });
}, { deep: true });

// Expose methods to parent if needed
defineExpose({
    validateAllFields,
    getFormData: () => ({
        ...tenant.value,
        logoFile: logoFile.value
    })
});
</script>

<style scoped lang="scss">
.grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
}

.form-group {
    display: flex;
    flex-direction: column;
}

label {
    margin-bottom: 4px;
    font-weight: 500;
}

.white-input {
    --background: #fff;
    border-radius: 6px;
    border: 1px solid #ccc;
    padding: 4px 8px;
    min-height: 30px;

    &.ion-disabled {
        --background: #b6b3b3;
        border-color: #ddd;
        opacity: 0.7;
    }
}

.upload-section {
    grid-column: span 3;
    margin-top: 32px;
}

.upload-box {
    border: 2px dashed #47c3d3;
    border-radius: 8px;
    text-align: center;
    padding: 32px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    cursor: pointer;
}

.upload-box ion-icon {
    color: #47c3d3;
}

.file-input {
    margin-top: 12px;
    cursor: pointer;
    display: none;
}

ion-icon {
    font-size: 26px;
    cursor: pointer;
}

.upload-section-image {
    font-size: 1.2em;
    font-weight: bold;
    color: var(--ion-color-primary, #0054e9) !important;
    display: flex;
    align-items: center;
    gap: 6px;
}

.ion-text-wrap {
    margin-bottom: 20px;
}

ion-text {
    font-size: 16px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
}
</style>