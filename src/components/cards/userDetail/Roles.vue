<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>Roles</ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <p class="ion-padding-bottom">{{ $t('userDetailsSummary.roles.viewRoles') }}</p>
      <ion-item v-for="role in roles" :key="role.id" :detail="true">
        <ion-label>{{ role.name }}</ion-label>
      </ion-item>
    </ion-card-content>
    <div class="ion-footer">
      <div>
        <p @click="viewAllRoles()">{{ $t('userDetailsSummary.common.viewAll') }}</p>
      </div>
      <div>
        <p @click="openManageRolesPopup()">{{ $t('userDetailsSummary.roles.manageRole') }}</p>
      </div>
    </div>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonItem,
  IonLabel,
} from '@ionic/vue'
import { Role } from '@/common/types'
import { defineProps, PropType } from 'vue'
const props = defineProps({
  // Define any props if needed
  roles: {
    type: Array as PropType<Role[]>,
    required: false,
    default: () => [],
  },
})

const openManageRolesPopup = async () => {
  // TODO: Manage roles popup should open here.
}

const viewAllRoles = async () => {
   // TODO: View all roles popup should open here.
}
</script>

<style scoped lang="scss">
ion-item {
  --detail-icon-color:var(--ion-color-primary);
  --detail-icon-opacity: none;
}

ion-card-title {
  margin-bottom: 0px;
}
</style>