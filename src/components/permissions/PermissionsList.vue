<template>
    <ion-card>
        <ion-card-header class="ion-justify-content-between ion-align-items-center ion-padding-horizontal"
            style="display: flex; flex-direction: row;">
            <div class="ion-text-start ion-font-bold ion-text-wrap" style="font-size: 1.25rem;">
                <h4>{{ t("permissionsList.mainTitle") }}</h4>
                <p class="subtitle">{{ t("permissionsList.subTitle") }}</p>
            </div>

            <div class="ion-align-items-center" style="display: flex; gap: 1rem;">
                
                <ion-button @click="exportToCSV">{{ t("permissionsList.export") }}</ion-button>
                <ion-button @click="$emit('create-permission')">{{ t("permissionsList.createNewPermissions")
                    }}</ion-button>
            </div>
        </ion-card-header>


        <ion-card-content>
            <ion-grid>
                <ion-row class="font-semibold border-b custom-grid">
                    <ion-col size="4">{{ t("permissionsList.title") }}</ion-col>
                    <ion-col class="ion-text-start">{{ t("permissionsList.permissions") }}</ion-col>
                    <ion-col class="ion-text-end">{{ t("permissionsList.creationDate") }}</ion-col>
                </ion-row>
                <ion-row v-for="(permission, index) in permissions" :key="index"
                    class="items-center border-b border-s border-e py-2">
                    <ion-col size="4">
                        <div class="title">
                            <ion-checkbox :checked="permission.isSelected" />
                            <ion-text>{{ permission.title }}</ion-text>
                        </div>
                    </ion-col>
                    <ion-col class="ion-text-start">{{ permission.name }}</ion-col>
                    <ion-col class="flex ion-justify-content-end">
                        <div class="title flex ion-justify-content-end">
                            <ion-text>{{ permission.creationDate }}</ion-text>
                            <!-- <ion-icon :icon="trashOutline" class="trash-icon" @click="deletePermission(permission.id)" /> -->
                        </div>
                    </ion-col>
                </ion-row>
            </ion-grid>

        </ion-card-content>
    </ion-card>
</template>

<script setup>
import { ref, watch } from 'vue';
import * as XLSX from 'xlsx';
import {
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonButton,
    IonCheckbox,
    IonIcon,
    IonItem,
    IonList,
    IonPopover,
    IonText,
    alertController,
} from '@ionic/vue';
import { trashOutline, chevronDownOutline, chevronUpOutline } from 'ionicons/icons';
import { useI18n } from 'vue-i18n';
import { useAppStore } from '@/store/app';
import { useApplicationStore } from '@/store/applications';
const appStore = useAppStore();
const applicationStore = useApplicationStore();
const { t } = useI18n();
const permissions = ref([]);

const props = defineProps({
    applicationId: {
        type: String,
        required: true
    }
});

const isPopoverOpen = ref(false);
const popoverEvent = ref(null);

function presentPopover(ev) {
    popoverEvent.value = ev;
    isPopoverOpen.value = true;
}

async function deletePermission(permissionId) {
    const alert = await alertController.create({
        header: t("permissionsList.deletePermissionTitle"),
        message: t("permissionsList.deletePermissionMessage"),
        buttons: [
            {
                text: t("permissionsList.cancel"),
                role: 'cancel',
                cssClass: 'secondary',
                handler: () => {
                    console.log('Deletion cancelled');
                }
            }, {
                text: t("permissionsList.confirm"),
                handler: () => {
                    deletePermissionById(permissionId);
                }
            }
        ]
    })
    await alert.present();
}

const deletePermissionById = async (permissionId) => {
    const deletePermission = await applicationStore.removePermission(permissionId, props.applicationId);
    if (deletePermission) {
        permissions.value = permissions.value?.filter((obj) => obj.id !== permissionId);
    } else {
        const errorAlert = await alertController.create({
            header: t("permissionsList.errorTitle"),
            message: t("permissionsList.errorMessage"),
            buttons: ['OK']
        });
        await errorAlert.present();
    }
}

watch(() => props.applicationId, async (newVal) => {
    if (newVal) {
        appStore.setLoading(true)
        const permissionsData = await applicationStore.fetchPermissionsForApplication(newVal);
        permissions.value = permissionsData?.map(permission => ({
            id: permission.id,
            title: permission.description,
            name: permission.name,
            creationDate: new Date(permission.createdAt).toLocaleDateString(),
            isSelected: false
        })) || [];
        appStore.setLoading(false)
    }
}, { immediate: true });

const exportToCSV = () => {
    if (!permissions.value.length) return;

    try {
        const data = permissions.value.map((permission) => ({
            [t('permissionsList.title')]: permission.title,
            [t('permissionsList.permissions')]: permission.name,
            [t('permissionsList.creationDate')]: permission.creationDate,
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, t('permissionsList.mainTitle') || 'Permissions');

        const workbookName = `${t('permissionsList.mainTitle') || 'permissions'}.xlsx`;

        XLSX.writeFile(workbook, workbookName);
    } catch (error) {
        console.error('Error exporting data:', error);
    }
};

</script>

<style scoped>
.text-xl {
    font-size: 1.25rem;
}

.font-semibold {
    font-weight: 600;
}

.border-b {
    border-bottom: 0.0625rem solid #ccc;
}

.border-e {
    border-right: 0.0625rem solid #ccc;
}

.border-s {
    border-left: 0.0625rem solid #ccc;
}

.py-2 {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
}

.space-x-4>*+* {
    margin-left: 1rem;
}

.title {
    display: flex;
    gap: 0.3125rem;
    align-items: center;
}

.trash-icon {
    font-size: 1.25rem;
    color: #006c93;
    cursor: pointer;
}

.custom-grid {
    border: 0.0625rem solid #ccc;
    background-color: #f5f5f5;
    border-top-left-radius: 0.3125rem;
    border-top-right-radius: 0.3125rem;
}

ion-col {
    padding-bottom: 0.625rem !important;
    padding-top: 0.625rem !important;
}

ion-row:last-child {
    border-bottom-left-radius: 0.3125rem;
    border-bottom-right-radius: 0.3125rem;
}

.subtitle {
    margin-top: 0.25rem;
    font-weight: 400;
    font-size: 1rem;
    line-height: 1.5rem;
    letter-spacing: 0px;
    color: #000000CC;
}

h4 {
    font-weight: 400;
    font-size: 1.25rem;
    line-height: 1.5rem;
    letter-spacing: 0px;
    color: #000000CC;
}

ion-grid {
    color: black;
}

ion-card {
    padding: 1.625rem;
}

h4 {
    font-weight: 400;
    font-size: 1.25rem;
    line-height: 1.5rem;
    letter-spacing: 0px;
    color: #000000CC;
}
</style>