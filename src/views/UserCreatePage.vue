<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('userList') }}</h1>
          <p>{{ $t('userListDescription') }}</p>
        </div>
        <div class="body-content">
          <ion-row>
            <ion-col size="8" size-lg="2.5">
              <ion-card>
                <ion-card-content> </ion-card-content>
              </ion-card>
            </ion-col>
          </ion-row>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { IonContent, IonPage, IonRow, IonCol, IonCard, IonCardContent } from '@ionic/vue'
import ApplicationSideBar from '@/components/shared/ApplicationSideBar.vue'
import { useUserCreationStore } from '@/store/userCreation'

const userStore = useUserCreationStore()
</script>
