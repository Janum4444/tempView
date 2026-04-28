// Improved version of SignInPage.vue
<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { useAsureIdentity } from '@/composables/asure-identity'

const isSigningIn = ref(false)

async function attemptSignIn() {
  const { signIn } = useAsureIdentity()
  try {
    isSigningIn.value = true
    await signIn()
  } catch (error) {
    localStorage.removeItem('redirectRoute')
    console.error(error)
    alert('Something went wrong! Check the console for more details')
  } finally {
    isSigningIn.value = false
  }
}

// Use onMounted to call the function once instead of in the template
onMounted(() => {
  attemptSignIn()
})
</script>

<template>
  <p v-if="isSigningIn">Please wait...</p>
  <p v-else>Redirecting to login...</p>
</template>
