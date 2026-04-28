<template>
  <ion-loading
    :is-open="appStore.isLoading"
    :message="$t('signingOut')"
    css-class="loading-spinner"
  />
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { useAsureIdentity } from '@/composables/asure-identity'
import { useAppStore } from '@/store/app'

const isSigningIn = ref(false)
const appStore = useAppStore()

async function attemptSignOut() {
  const { signOut } = useAsureIdentity()
  try {
    isSigningIn.value = true
    await signOut()
  } catch (error) {
    localStorage.removeItem('redirectRoute')
    console.error(error)
    alert('Something went wrong! Check the console for more details')
  } finally {
    isSigningIn.value = false
  }
}

// Call the function once on mount instead of in the template
onMounted(() => {
  attemptSignOut()
  appStore.setLoading(true)
})
</script>
