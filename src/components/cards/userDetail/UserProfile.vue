<template>
  <ion-card>
    <ion-card-header>
      <ion-card-title>User Profile</ion-card-title>
      <ion-icon :icon="createOutline" @click="startEditing"></ion-icon>
    </ion-card-header>
    <ion-card-content>
      <div class="d-flex">
        <div class="avatar-container">
          <ion-avatar :alt="`${firstName} ${lastName}`">
            <img :src="avatarUrl" :alt="`${firstName} ${lastName}`" v-if="avatarUrl" />
            <div v-else class="placeholder-avatar">
              {{ firstName.charAt(0).toUpperCase()
              }}{{ lastName.charAt(0).toUpperCase() }}
            </div>
          </ion-avatar>
        </div>
        <div class="user-details">
          <div class="name">{{ firstName }} {{ lastName }}</div>
          <div>{{ username }}</div>
        </div>
      </div>
      <div class="details">
        <IonGrid>
          <IonRow class="ion-padding-bottom">
            <IonCol size="3" class="ion-text-bold">Name:</IonCol>
            <IonCol>{{ firstName }} {{ lastName }}</IonCol>
          </IonRow>
          <IonRow class="ion-padding-bottom">
            <IonCol size="3" class="ion-text-bold">{{
              $t('userDetailsSummary.userProfile.email')
            }}</IonCol>
            <IonCol>{{ email }}</IonCol>
          </IonRow>

          <!-- changed: phone row now respects phoneEditEnabled -->
          <IonRow class="ion-padding-bottom">
            <IonCol size="3" class="ion-text-bold">{{
              $t('userDetailsSummary.userProfile.phone')
            }}</IonCol>
            <IonCol>
              <div class="phone-display">
                <span class="phone-text">{{ phone || '' }}</span>
              </div>
            </IonCol>
          </IonRow>

          <IonRow class="ion-padding-bottom">
            <IonCol size="3" class="ion-text-bold">{{
              $t('userDetailsSummary.userProfile.lastActivity')
            }}</IonCol>
            <IonCol>{{
              formatDate(
                typeof createdAt === 'string' ? createdAt : createdAt.toISOString()
              )
            }}</IonCol>
          </IonRow>
        </IonGrid>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonAvatar,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
} from '@ionic/vue'
import { computed, ref } from 'vue'
import { formatDate } from '@/utils/utils'
import { createOutline } from 'ionicons/icons'
import { useUsersStore } from '@/store/users'
import { modalController, alertController } from '@ionic/vue'
import EditUserProfile from './EditUserProfile.vue'
import { useAppStore } from '@/store/app'
// Props
const props = defineProps({
  username: { type: String, required: true },
  email: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: { type: String, required: false, default: '' },
  avatarUrl: { type: String, required: false, default: '' },
  createdAt: { type: [String, Date], required: false, default: '' },
  // phoneEditEnabled prop removed — component checks feature flag at runtime
})
const avatarFontColors = {
  ae: '#755017',
  fj: '#610004',
  ko: '#006C93',
  pt: '#213265',
  uz: '#00516C',
}
const avatarBackgroundColors = {
  ae: '#F9D6A5',
  fj: '#FFC0C2',
  ko: '#85F1FF',
  pt: '#A8BCF9',
  uz: '#8DE1FF',
}
// Emits
const emit = defineEmits(['phone-updated', 'profile-updated', 'update:phone'])

const saving = ref(false)
const usersStore = useUsersStore()
const appStore = useAppStore()

// Start editing: open modal and handle returned updated fields
const startEditing = async () => {
  const editModal = await modalController.create({
    component: EditUserProfile,
    componentProps: {
      firstName: props.firstName,
      lastName: props.lastName,
      email: props.email,
      phone: props.phone,
      avatarUrl: props.avatarUrl,
    },
    cssClass: 'large',
  })
  await editModal.present()

  const { data } = await editModal.onDidDismiss()
  if (data && data.updated) {
    const u = data.updated
    // Persist changes to backend
    try {
      saving.value = true
      appStore.setSaving(true, 'Saving user')
      const input = {
        id: usersStore.currentUser?.id,
        input: {
          username: usersStore.currentUser?.username,
          email: u.email || props.email,
          firstName: u.firstName || props.firstName,
          lastName: u.lastName || props.lastName,
          mobileNumber: u.phone || props.phone,
        },
      }
      const updated = await usersStore.updateProfile(
        usersStore.currentUser?.id,
        input.input
      )
      if (updated) {
        if (u.phone) emit('update:phone', u.phone)
        emit('profile-updated', {
          firstName: u.firstName || props.firstName,
          lastName: u.lastName || props.lastName,
          email: u.email || props.email,
        })

        const alert = await alertController.create({
          header: 'Success',
          message: `User updated: ${updated.firstName} ${updated.lastName} (${updated.email})`,
          buttons: ['OK'],
        })
        await alert.present()
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to update user profile', err)
      appStore.addError({
        name: 'updateUserProfile',
        message: (err as Error)?.message || 'Unable to save user',
      })
    } finally {
      saving.value = false
      appStore.setSaving(false)
    }
  }
}

// Avatar color computation (simple deterministic colors)
const backgroundColor = computed(() => {
  const c = props.firstName?.charAt(0).toLowerCase() || ''
  if (c >= 'a' && c <= 'e') return avatarBackgroundColors.ae // ae
  if (c >= 'f' && c <= 'j') return avatarBackgroundColors.fj // fj
  if (c >= 'k' && c <= 'o') return avatarBackgroundColors.ko // ko
  if (c >= 'p' && c <= 't') return avatarBackgroundColors.pt // pt
  if (c >= 'u' && c <= 'z') return avatarBackgroundColors.uz // uz
  return '#BDBDBD'
})
const fontColor = computed(() => {
  const c = props.firstName?.charAt(0).toLowerCase() || ''
  if (c >= 'a' && c <= 'e') return avatarFontColors.ae // ae
  if (c >= 'f' && c <= 'j') return avatarFontColors.fj // fj
  if (c >= 'k' && c <= 'o') return avatarFontColors.ko // ko
  if (c >= 'p' && c <= 't') return avatarFontColors.pt // pt
  if (c >= 'u' && c <= 'z') return avatarFontColors.uz // uz
  return '#757575'
})

// phone editing capability moved into EditUserProfile.vue
</script>

<style scoped>
.d-flex {
  display: flex;
  gap: 2rem;
  margin-bottom: 3rem;
}
.name {
  font-size: 1.5rem;
}
ion-col:first-child {
  font-weight: 500;
}
ion-col {
  --ion-grid-column-padding: 0;
}
ion-avatar {
  width: 4rem;
  height: 4rem;
  --border-radius: 50%;
}
.placeholder-avatar {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  /* use computed values from script */
  color: v-bind(fontColor);
  background-color: v-bind(backgroundColor);
  font-size: 24px;
  border-radius: 50%;
}
ion-icon {
  cursor: pointer;
  font-size: 1.5rem;
  color: var(--ion-color-primary);
}
ion-card-header {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}
</style>
