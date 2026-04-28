<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <ion-breadcrumbs>
          <ion-breadcrumb href="/home">
            {{ $t('users') }}
            <ion-icon slot="separator" :icon="chevronForwardOutline"></ion-icon>
          </ion-breadcrumb>
          <ion-breadcrumb
            >{{ usersStore?.currentUser?.firstName }}
            {{ usersStore?.currentUser?.lastName }}</ion-breadcrumb
          >
        </ion-breadcrumbs>
        <ion-grid>
          <ion-row>
            <ion-col size="16" size-xl="4" class="ion-padding-end">
              <UserProfile
                :username="usersStore?.currentUser?.username"
                :firstName="usersStore?.currentUser?.firstName"
                :lastName="usersStore?.currentUser?.lastName"
                :email="usersStore?.currentUser?.email"
                :phone="usersStore?.currentUser?.mobileNumber"
                :avatarUrl="usersStore?.currentUser?.avatar"
                :createdAt="usersStore?.currentUser?.createdAt"
              />
            </ion-col>
            <ion-col size="16" size-xl="6">
              <UserMaintenance />
            </ion-col>
            <ion-col size="16" size-xl="6">
               <UserDevices />
            </ion-col>
          </ion-row>
          <ion-row>
            <ion-col size="16">
              <UserAccessDetail />
            </ion-col>
          </ion-row>
        </ion-grid>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import {
  IonPage,
  IonContent,
  IonRow,
  IonGrid,
  IonCol,
  IonBreadcrumbs,
  IonBreadcrumb,
  IonIcon,
} from '@ionic/vue'
import { computed, onMounted, toRef, watch } from 'vue'
import { useUsersStore } from '@/store/users'
import { useAppStore } from '@/store/app'
import UserProfile from '@/components/cards/userDetail/UserProfile.vue'
import UserAccessDetail from '@/components/cards/userDetail/UserAccessDetail.vue'
import UserMaintenance from '@/components/cards/userDetail/UserMaintenance.vue'
import UserDevices from '@/components/cards/userDetail/UserDevices.vue'
import { chevronForwardOutline } from 'ionicons/icons'
// on mounted get user by id from params
import { useRoute } from 'vue-router'
const usersStore = useUsersStore()
const appStore = useAppStore()
const route = useRoute()

const saving = computed(() => appStore.saving)

onMounted(async () => {
  const userId = route.params.id as string
  await usersStore.fetchUserById(userId)
  await usersStore.fetchExclusionsForUser(userId)
})

watch(saving, async (isSaving) => {
  if (!isSaving) {
    const userId = route.params.id as string
    await usersStore.fetchUserById(userId)
    await usersStore.fetchExclusionsForUser(userId)
  }
})
</script>
<style scoped>
ion-grid {
  --ion-grid-columns: 16;
  padding-bottom: 2rem;
  --ion-grid-padding: 0;
}
ion-col {
  --ion-grid-columns: 16;
  --ion-grid-column-padding: 01rem;
  --ion-grid-column-padding-xs: 0rem;
}
</style>
