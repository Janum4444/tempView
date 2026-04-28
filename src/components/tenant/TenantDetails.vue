<template>
    <ion-header>
        <ion-toolbar>
            <ion-title>{{ props.mode === 'create' ? t("tenantDetails.createTitle") : t("tenantDetails.title")
                }}</ion-title>
            <ion-buttons slot="end">
                <ion-icon :icon="closeOutline" @click="cancel"></ion-icon>
            </ion-buttons>
        </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
        <TenantDetailsForm ref="tenantForm" :mode="props.mode" :initial-data="initialTenantData"
            @update:formData="handleFormUpdate" @update:validationStatus="handleValidationUpdate" />
    </ion-content>
    <ion-footer class="ion-padding">
        <ion-button expand="block" fill="clear" class="cancel-color" @click="cancel">{{ t('cancel') }}</ion-button>
        <ion-button expand="block" color="primary" @click="saveDetails">{{ t('save') }}</ion-button>
    </ion-footer>
</template>

<script setup lang="ts">
import { TenantForm, useTenantsStore } from '@/store/tenants';
import {
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonFooter,
    IonIcon,
    modalController,
} from '@ionic/vue'
import { closeOutline } from 'ionicons/icons';
import { ref } from 'vue'
import { useI18n } from 'vue-i18n';
import TenantDetailsForm from './TenantDetailsForm.vue';

const { t } = useI18n();
const tenantStore = useTenantsStore();
const tenantForm = ref();

const formData = ref<TenantForm>({
    name: '',
    displayName: '',
    notificationName: '',
    emailSenderAddress: '',
    cognitoUserpoolId: '',
    subdomain: '',
    primaryColor: '',
    secondaryColor: '',
    logoUrl: ''
});
const isFormValid = ref(false);

const props = defineProps({
    mode: {
        default: "create",
        type: String
    },
    initialData: {
        type: Object as () => TenantForm,
        default: () => ({})
    }
})

const initialTenantData = ref({
    ...formData.value,
    ...props.initialData
});

function handleFormUpdate(data) {
    formData.value = data;
}

function handleValidationUpdate(isValid) {
    isFormValid.value = isValid;
}

async function saveDetails() {
    const isValid = tenantForm.value?.validateAllFields();

    if (isValid) {
        if (props.mode === 'create') {
            await tenantStore.createTenant(formData.value);
            modalController.dismiss(formData.value, 'save');
        } else if (props.mode === 'edit') {
            await tenantStore.updateTenant("", formData.value);
            modalController.dismiss(formData.value, 'save');
        }
    } else {
        console.log('Validation failed. Please check the required fields.');
    }
}

const cancel = () => modalController.dismiss(null, 'cancel');
</script>

<style scoped>
ion-footer {
    display: flex;
    justify-content: space-between;
    padding: 20px;
    background: white;
}

ion-button.cancel-color {
    color: var(--ion-color-primary, #0054e9) !important;
}

ion-icon {
    font-size: 26px;
    cursor: pointer;
}
</style>