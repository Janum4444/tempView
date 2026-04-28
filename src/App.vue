<template>
  <ion-app>
    <DesktopHeader @toggle-menu="toggleMenu" />
    <DesktopMenu v-if="!showDesktopMenu" @close="toggleMenu" :isOpen="showMenu" />
    <ion-split-pane content-id="main-content" class="split-pane">
      <DesktopMenu v-if="showDesktopMenu" />
      <ion-router-outlet id="main-content" :key="router.currentRoute.value.fullPath"
        class="router-outlet"></ion-router-outlet>
    </ion-split-pane>
    <ion-loading :is-open="appStore.isLoading || appStore.isSaving" :message="appStore.message"
      css-class="loading-spinner" />
    <ion-toast :isOpen="inError && !appStore.isLoading && !appStore.isSaving" position="bottom" cssClass="error-toast"
      :message="errorMessage" :icon="alertCircleOutline" :duration="2000" @didDismiss="
        () => {
          inError = false
          appStore.clearErrors()
        }
      " />
    <ion-toast :isOpen="isSuccess && !appStore.isLoading" position="bottom" cssClass="success-toast"
      :message="successMessage" :icon="checkmarkCircleOutline" :duration="2000" @didDismiss="
        () => {
          inError = false
          appStore.successMessage = ''
        }
      " />
  </ion-app>
</template>

<script setup lang="ts">
import {
  IonApp,
  IonRouterOutlet,
  IonSplitPane,
  IonLoading,
  IonToast,
  alertController,
} from '@ionic/vue'
import { alertCircleOutline, checkmarkCircleOutline } from 'ionicons/icons'
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/store/app'
import { useUserCreationStore } from '@/store/userCreation'
import DesktopHeader from './components/layout/header/desktop/DesktopHeader.vue'
import DesktopMenu from './components/layout/header/desktop/DesktopMenu.vue'
import router from './router'
import { useAuthStore } from '@/store/auth'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { Userpilot } from 'userpilot'
import { FeatureFlags } from '@/common/FeatureFlags'
const vendorFeatureFlagsStore = useVendorFeatureFlags()

const appStore = useAppStore()
const userCreationStore = useUserCreationStore()
const authStore = useAuthStore()
const showMenu = ref(false)
const showDesktopMenu = ref(false)
const inError = ref(false)
const errorMessage = ref('')
const isSuccess = ref(false)
const successMessage = ref('')

// Toggle the menu visibility
const toggleMenu = () => {
  showMenu.value = !showMenu.value
}

// Update `showMenu` based on screen size
const updateScreenSize = () => {
  showMenu.value = false
  showDesktopMenu.value = window.innerWidth > 992
}

// Warn user before page refresh if setup is not complete
const beforeUnloadHandler = (event: BeforeUnloadEvent) => {
  if (appStore.isIgnoreBeforeUnload) return
  if (userCreationStore.isUserEditing) {
    event.preventDefault()
    event.returnValue =
      'Your setup is not complete. Refreshing the page will result in the loss of all unsaved data.'
    return event.returnValue
  }
}

// Add event listener for window resize
onMounted(() => {
  window.addEventListener('resize', updateScreenSize)
  updateScreenSize() // Ensure the state is correct on mount

  window.addEventListener('beforeunload', beforeUnloadHandler)
})

// Remove event listener when component is unmounted
onUnmounted(() => {
  window.removeEventListener('resize', updateScreenSize)
  window.removeEventListener('beforeunload', beforeUnloadHandler)
})
watch(
  () => appStore.errors,
  async (newVal, oldal) => {
    // if last item in array has message then in error
    if (newVal != undefined && newVal.length > 0 && newVal[newVal.length - 1].message) {
      if (newVal[newVal.length - 1].name === 'SessionExpired') {
        // Show alert instead of toast for session expired
        const alert = await alertController.create({
          header: 'Session Ended',
          message: newVal[newVal.length - 1].message,
          buttons: ['OK'],
        })
        await alert.present()
        inError.value = false
        errorMessage.value = ''
        appStore.clearErrors()
      } else {
        inError.value = true
        errorMessage.value = newVal[newVal.length - 1].message
      }
    }
  },
  { immediate: true, deep: true }
)
watch(
  () => appStore.successMessage,
  (newVal) => {
    if (newVal) {
      isSuccess.value = true
      successMessage.value = newVal
    } else {
      isSuccess.value = false
    }
  },
  { immediate: true }
)
watch(
  () => authStore.isLoaded,
  async (newVal) => {
    if (newVal) {
      await vendorFeatureFlagsStore.setFeatureFlags()
    }
  }
)
watch(
  () => vendorFeatureFlagsStore.flags,
  (newVal) => {
    if (newVal && authStore.getAsureUserId) {
      const treatment = vendorFeatureFlagsStore.isFeatureEnabled(FeatureFlags.EmbedUserpilot)
      if (treatment === 'on' || treatment === 'control') {
        Userpilot.initialize(import.meta.env.VITE_APP_USERPILOT_KEY)
        Userpilot.identify(
          authStore.getAsureUserId, // User Unique ID
          {
            name: authStore.lastName,
            email: authStore.userInfo.email,
            tenant: {
              id: authStore.getTenantId,
            },
          }
        )
      }
    }
  },
  { deep: true,  immediate: true }
)
</script>

<style scoped>
ion-split-pane {
  top: 80px;
  /* Adjust for the header height */
  z-index: 1;
  /* Ensure it is above other elements */
}

ion-router-outlet {
  position: relative;
  z-index: 0;
  /* Ensure it does not overlap the split-pane */
  height: 100%;
  /* Ensure it fills the available space */
}

.split-pane {
  display: flex;
  flex-direction: row;
}

.router-outlet {
  flex: 1;
  overflow: auto;
  /* Ensure scrolling works properly */
}

ion-toast.error-toast {
  --background: #fcebed;
  --box-shadow: 3px 3px 10px 0 rgba(0, 0, 0, 0.2);
  --color: #db0020;
  --border-style: solid;
  --border-width: 0 0 0 6px;
  --border-color: #db0020;
  font-size: 1rem;
}

ion-toast.success-toast {
  --background: #eef9f2;
  --box-shadow: 3px 3px 10px 0 rgba(0, 0, 0, 0.2);
  --color: #2bb55c;
  --border-style: solid;
  --border-width: 0 0 0 6px;
  --border-color: #2bb55c;
  font-size: 1rem;
}
</style>
