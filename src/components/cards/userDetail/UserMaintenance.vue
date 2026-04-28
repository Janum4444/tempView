<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>{{
        $t('userDetailsSummary.userMaintenance.userMaintenance')
      }}</ion-card-title>
    </ion-card-header>
    <ion-card-content>
      <ion-grid>
        <ion-row>
          <ion-col>
            <div class="column-header">
              {{ $t('userDetailsSummary.userMaintenance.disableUser') }}
            </div>
            <p>
              {{ $t('userDetailsSummary.userMaintenance.userDisable') }}
            </p>
            <ion-toggle
              v-model="isDisabled"
              color="danger"
              labelPlacement="start"
              label="Disable User"
              @ionChange="
                (event) => {
                  disableUser(event)
                  // Logic to disable the user
                }
              "
            />
          </ion-col>
          <ion-col>
            <div class="column-header">
              {{ $t('userDetailsSummary.userMaintenance.deleteUser') }}
            </div>
            <p>
              {{ $t('userDetailsSummary.userMaintenance.userDelete') }}
            </p>
            <div class="w-50">
              <ion-button @click="deleteUser()">{{
                $t('userDetailsSummary.userMaintenance.deleteUser')
              }}</ion-button>
            </div>
          </ion-col>
        </ion-row>
        <ion-row>
          <ion-col>
            <div class="column-header">
              {{ $t('userDetailsSummary.userMaintenance.userPassword') }}
            </div>
            <p>
              {{ $t('userDetailsSummary.userMaintenance.clickLogin') }}
            </p>
            <div>
              <ion-button @click="resetPassword()">{{
                $t('userDetailsSummary.userMaintenance.resetPassword')
              }}</ion-button>
            </div>
          </ion-col>
          <ion-col></ion-col>
        </ion-row>
      </ion-grid>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonToggle,
  IonButton,
} from '@ionic/vue'
import { ref, defineExpose } from 'vue'
import { alertController } from '@ionic/vue'
import { useAppStore } from '@/store/app'
import { useUsersStore } from '@/store/users'

const appStore = useAppStore()
const userStore = useUsersStore()

const resetPassword = async () => {
  let success
  const alert = await alertController.create({
    header: 'Reset Password',
    message: 'Are you sure you want to reset the password for this user?',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
      },
      {
        text: 'Reset',
        handler: async () => {
          appStore.setLoading(true, 'Updating')
          success = await userStore.forcePasswordReset()
          appStore.setLoading(false)
          if (success) {
            appStore.addSuccess(
              'Force password reset initiated. User will be prompted to change their password on next login.'
            )
          }
          // Logic to reset the password
        },
      },
    ],
  })
  await alert.present()
}
const disableUser = async (event: any) => {
  const isDisabled = event.detail.checked
  let success
  const alert = await alertController.create({
    header: `${isDisabled ? 'Disable' : 'Enable'} User`,
    message: `Are you sure you want to ${
      isDisabled ? 'disable' : 'enable'
    } this user? This action will only affect the user's ability to log in. Further actions may be required in some applications.`,
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
      },
      {
        text: isDisabled ? 'Disable' : 'Enable',
        handler: async () => {
          appStore.setLoading(true, 'Updating')
          success = await userStore.setUserActivationStatus(
            userStore.currentUser.id,
            !isDisabled ? 'enable' : 'disable'
          )
          appStore.setLoading(false)
          // Logic to disable or enable the user
        },
      },
    ],
  })
  await alert.present()
  const { role } = await alert.onDidDismiss()

  if (role === 'cancel') {
    // Reset the toggle if the user cancels
    event.target.checked = !isDisabled
  } else if (role !== 'cancel' && success) {
    // alert the user of the success or failure
    appStore.addSuccess(`User has been ${isDisabled ? 'disabled' : 'enabled'}`)
  }
}
const isDisabled = ref(false)

const deleteUser = async () => {
  let success
  const alert = await alertController.create({
    header: 'Delete User',
    message:
      'Are you sure you want to delete this user? This action will only affect the Asure Id account for the user. Further actions may be required in some applications.',
    buttons: [
      {
        text: 'Cancel',
        role: 'cancel',
      },
      {
        text: 'Delete',
        handler: async () => {
          appStore.setLoading(true, 'Deleting')
          success = await userStore.deleteUser(userStore.currentUser.id)
          if (success) {
            appStore.addSuccess('User has been deleted')
          }
          appStore.setLoading(false)
          // Logic to delete the user
        },
      },
    ],
  })
  await alert.present()
}
isDisabled.value = !userStore.currentUser.active
defineExpose({
  resetPassword,
  disableUser,
  deleteUser,
})
</script>

<style scoped>
ion-card-title {
  margin-bottom: 0px;
}
ion-card-content {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.column-header {
  font-size: 1.25rem;
  font-weight: 500;
  color: #006c93;
}

ion-col {
  display: flex;
  flex-direction: column;
  justify-content: stretch;
  gap: 1rem;
  height: 90%;
}

ion-row {
  gap: 2rem;
}

ion-button {
  flex: 0;
}

ion-toggle {
  flex: 0;
}

.w-50 {
  width: 50%;
}
</style>
