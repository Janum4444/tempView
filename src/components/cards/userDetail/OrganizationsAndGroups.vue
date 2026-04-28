<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>Organizations and Groups</ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <p class="ion-padding-bottom">
        {{ $t('userDetailsSummary.organizationAndGroups.viewOrganization') }}
      </p>
      <ion-item v-for="org in organizations" :key="org.id" :detail="true">
        <ion-label>{{ org.displayName }}</ion-label>
      </ion-item>
    </ion-card-content>
    <div class="ion-footer">
      <div>
        <p @click="viewAllOrganization()">
          {{ $t('userDetailsSummary.common.viewAll') }}
        </p>
      </div>
      <div>
        <p @click="openManageOrganization()">
          {{ $t('userDetailsSummary.organizationAndGroups.manageOrganizations') }}
        </p>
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
import { defineProps, PropType } from 'vue'
import { SimpleOrganization } from '@/common/types'
import { modalController } from '@ionic/vue'
import UserSetupModal from '@/components/modals/user/UserSetupModal.vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useUsersStore } from '@/store/users'
const props = defineProps({
  // Define any props if needed
  organizations: {
    type: Array as PropType<SimpleOrganization[]>,
    required: false,
    default: () => [],
  },
  applicationsSelected: {
    type: Array,
    required: false,
    default: () => [],
  },
})

const openManageOrganization = async () => {
  const currentUser = useUsersStore().getCurrentUser
  // take the user.roles and construct the following applicationSummaryData
  // take user information and add it in applicationSummaryData in userCreateStore
  const modal = await modalController.create({
    component: UserSetupModal,
    cssClass: 'xxlarge',
    componentProps: {
      mode: 'modify',
      startStep: 2,
      applicationsSelected: props.applicationsSelected,
    },
    backdropDismiss: false,
  })
  await modal.present()
}

const viewAllOrganization = async () => {
  // TODO: View all roles popup should open here.
}
</script>

<style scoped>
ion-item {
  --detail-icon-color: var(--ion-color-primary);
  --detail-icon-opacity: none;
}

ion-card-title {
  margin-bottom: 0px;
}
</style>
