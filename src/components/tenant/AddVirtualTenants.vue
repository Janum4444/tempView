<template>
  <ion-header>
       <ion-toolbar>
         <ion-title>{{ t("AddVirtualTenants.title") }}</ion-title>
         <ion-buttons slot="end">
           <ion-button @click="cancel()">
             <ion-icon :icon="closeOutline"></ion-icon>
           </ion-button>
         </ion-buttons>
       </ion-toolbar>
     </ion-header>
     <ion-content>
       <div>
         <ion-card class="ion-card-color">
           <div class="flex flex-col space-y-4">
             <div v-for="(tenant, index) in tenants" :key="index" class="flex items-center space-x-2">
               <ion-card>
                 <div class="field-container">
                   <div class="left-container">
                     <ion-label class="w-16 text-right pr-2 shrink-0">{{ t("AddVirtualTenants.name") }}</ion-label>
                     <ion-item class="flex-grow rounded-md shadow-sm">
                       <ion-input v-model="tenants[index]" placeholder="Enter tenant name"
                         class="ion-padding-start"></ion-input>
                     </ion-item>
                   </div>
                   <div class="right-container">
                     <ion-button v-if="index === 0 && tenants.length === 1" @click="addTenant" fill="clear"
                       color="primary" class="w-10 h-10 shrink-0">
                       <ion-icon :icon="addCircleOutline" size="large"></ion-icon>
                     </ion-button>
                     <ion-button v-else-if="index === tenants.length - 1" @click="addTenant" fill="clear"
                       color="primary" class="w-10 h-10 shrink-0">
                       <ion-icon :icon="addCircleOutline" size="large"></ion-icon>
                     </ion-button>
                     <ion-button v-if="tenants.length > 1" @click="removeTenant(index)" fill="clear" color="primary"
                       class="w-10 h-10 shrink-0">
                       <ion-icon :icon="removeCircleOutline" size="large"></ion-icon>
                     </ion-button>
                   </div>
                 </div>
               </ion-card>
             </div>
           </div>
         </ion-card>
       </div>

     </ion-content>
     <ion-footer class="ion-padding">
       <div class="items-center">
         <ion-button color="primary" fill="clear" @click="cancel()" class="close-btn-color">Close</ion-button>
         <ion-button @click="confirm()" class="px-6 py-3 rounded-md shadow-md">{{ t('AddVirtualTenants.addVirtualTenants') }}</ion-button>
       </div>
     </ion-footer>
</template>

<script setup lang="ts">
import {
 IonContent,
 IonHeader,
 IonPage,
 IonTitle,
 IonToolbar,
 IonModal,
 IonButton,
 IonButtons,
 IonIcon,
 IonItem,
 IonLabel,
 IonInput,
 IonFooter,
 modalController,
 toastController,
} from '@ionic/vue';
import { ref, onMounted } from 'vue';
const {t}= useI18n();
import { addCircleOutline, removeCircleOutline, closeOutline } from 'ionicons/icons';
import { useI18n } from 'vue-i18n';

const isModalOpen = ref(false);

const tenants = ref(['']); 


const modal = ref();

const presentingElement = ref<HTMLElement | null>(null);


onMounted(() => {
 presentingElement.value = document.querySelector('#app');
});


const addTenant = () => {
 tenants.value.push('');
};

const removeTenant = (index: number) => {
 if (tenants.value.length > 1) { 
   tenants.value.splice(index, 1);
 }
};


const cancel = () => {
 modalController.dismiss(null, 'cancel');
};


const confirm = async () => {
 const validTenants = tenants.value.filter(name => name.trim() !== '');

 if (validTenants.length !== tenants.value.length) {
   const toast = await toastController.create({
     message: t('AddVirtualTenants.error'),
     duration: 3000,
     color: "danger"
   })
   await toast.present()
 } else {
   modalController.dismiss(validTenants, 'confirm');
 }
};


const onWillDismiss = (ev: CustomEvent) => {
 if (ev.detail.role === 'confirm') {
   console.log(`Modal confirmed with data: ${JSON.stringify(ev.detail.data)}`);
 } else {
   console.log('Modal dismissed without confirmation.');
 }
 isModalOpen.value = false;
};
</script>

<style scoped lang="scss">

ion-modal {
 --width: 90%;
 height: auto;
 --border-radius: 10px;
 --box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
}

ion-modal::part(content) {
 padding: 16px;
}

ion-item {
 --border-radius: 8px;
 --inner-padding-end: 0;
 padding-left: 16px;
}

ion-input {
 --padding-start: 0;
}

ion-button {
 --border-radius: 8px;
 --box-shadow: none;
 text-transform: none;
}

ion-button.px-6.py-3 {
 --background: var(--ion-color-primary);
 --color: white;
}

ion-button[fill="clear"] {
 --color: var(--ion-color-medium);
}

ion-icon[size="large"] {
 font-size: 28px;
}

ion-content {
 overflow-y: scroll;
}

.field-container {
 display: flex;
 justify-content: space-between;

 .left-container {
   display: flex;
   align-items: center;
   width: 100%;
 }

 .right-container {
   display: flex;
 }

 ion-item {
   width: 100%;
 }
}

ion-card {
 margin-bottom: 14px;
 background: var(--ion-color-light);
}

ion-footer .items-center {
 display: flex;
 justify-content: space-between;

}

.close-btn-color {
 color: none;
}

.ion-card-color {
 background: white;
}
</style>
