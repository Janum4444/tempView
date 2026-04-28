<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <ion-breadcrumbs>
          <ion-breadcrumb  href="/applications" class="breadcrumbColor">{{
            $t('Applications')
          }}
          <ion-icon slot="separator" :icon="chevronForwardOutline"></ion-icon>
          </ion-breadcrumb>
          <ion-breadcrumb>{{ currentApplication?.displayName }}</ion-breadcrumb>
        </ion-breadcrumbs>
        <p class="subtitle">View & edit details of this application</p>
      </div>
      <div>
        <ion-grid>
          <ion-row class="ion-align-items-start">
            <ion-col size="8" size-md="3" class="ion-no-padding">
              <ion-grid>
                <ion-row class="ion-padding-top">
                  <ion-col class="ion-no-padding">
                    <ApplicationBasicDetails 
                    :name="currentApplication?.name" 
                    :display-name="currentApplication?.displayName"
                    :description="currentApplication?.description"
                    :application-id="currentApplication?.id"/>
                  </ion-col>
                </ion-row>
                <ion-row class="ion-padding-top">
                  <ion-col class="ion-no-padding">
                    <Callbacks :callbackUrls="applicationCallbacks || []"
                    :application-id="currentApplication?.id" />
                  </ion-col>
                </ion-row>
              </ion-grid>
            </ion-col>
            <ion-col size="8" size-md="5">
              <PermissionsList :applicationId="currentApplication?.id" @create-permission="handleCreatePermission"/>
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import ApplicationBasicDetails from '@/components/applicationBasicDetails/ApplicationBasicDetails.vue'
import Callbacks from '@/components/callbacks/Callbacks.vue'
import PermissionsList from '@/components/permissions/PermissionsList.vue'
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonContent,
  IonPage,
  IonBreadcrumbs,
  IonBreadcrumb,
  IonGrid,
  IonRow,
  IonCol,
  modalController,
} from '@ionic/vue'
import { CallbackUrls, useApplicationStore } from '@/store/applications'
import PermissionModal from '@/components/modals/permission/PermissionModal.vue'
import { chevronForwardOutline } from 'ionicons/icons'
const applicationId = ref<string>('');
const applicationStore = useApplicationStore();
const currentApplication = ref<any>(null);
const applicationCallbacks = ref<CallbackUrls[]>([]);

onMounted(async () => {
  const route = useRoute()
  applicationId.value = route?.params?.id as string;
  await applicationStore.getApplicationDetails(applicationId.value);
  currentApplication.value = applicationStore.currentApplication;
  applicationCallbacks.value = getCallbacksAsObject(currentApplication?.value?.callbackUrls);
})

watch(() => applicationStore.currentApplication, (newVal) => {
  currentApplication.value = newVal;
  applicationCallbacks.value = getCallbacksAsObject(currentApplication?.value?.callbackUrls);
});

function getCallbacksAsObject(callbackUrls) {
  let splittedCallbackURLs = callbackUrls?.split(',') || [];
  splittedCallbackURLs = splittedCallbackURLs.map((obj, index) => {
    return {
      id: index,
      value: obj
    }
  });
  return splittedCallbackURLs
}

async function handleCreatePermission() {
  const permissionModal = await modalController.create({
    component: PermissionModal,
    cssClass: 'large',
    componentProps: {
      applicationId: currentApplication.value?.id,
    },
  });

  await permissionModal.present();
  await permissionModal.onDidDismiss();
}
</script>


<style scoped>
ion-breadcrumb.breadcrumbColor {
  color: #006c93;
}
.subtitle {
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.75rem;
  letter-spacing: 0;
  margin: 0;
}
</style>
