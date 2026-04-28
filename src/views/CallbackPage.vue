<template>
  <p v-if="redirectedCallback"></p>
</template>
<script lang="ts" setup>
import { useAsureIdentity } from '@/composables/asure-identity'
import router from '../router/index'
import { defineExpose, onMounted } from 'vue'
import { useAuthStore } from '@/store/auth'
import { useAppStore } from '@/store/app'
import { alertController } from '@ionic/vue'

const redirectedCallback = true
const appStore = useAppStore()

async function showErrorAlert() {
  const alert = await alertController.create({
    header: 'Unable to retrieve user information',
    message: 'We were unable to retrieve your user information. Please try again.',
    backdropDismiss: false,
    buttons: [
      {
        text: 'Retry',
        handler: async () => {
          const { signOut } = useAsureIdentity()
          await signOut()
        },
      },
    ],
  })
  await alert.present()
}

async function handleCallback() {
  const { signinRedirectCallback, getUser } = useAsureIdentity()

  try {
    await signinRedirectCallback()
    await getUser()
    const authStore = useAuthStore()
    await authStore.getUserOrganizationAssignments()
    // Redirect to saved page if exists, else Home
    if (appStore.redirectPage) {
      router.push(appStore.redirectPage)
      appStore.redirectPage = ''
    } else {
      router.push({ name: 'Home' })
    }
  } catch (err) {
    router.push({ name: 'SignIn' })
    appStore.setLoading(false)
    appStore.addError({
      name: 'CallbackError',
      message: 'Unable to retrieve your user information. Please try again.',
    })

    await showErrorAlert()
  }
}

if (redirectedCallback) {
  handleCallback()
}
defineExpose({
  redirectedCallback,
})
onMounted(() => {
  appStore.setLoading(true)
})
</script>
