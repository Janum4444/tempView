<template>
  <ion-icon
    :icon="logOutOutline"
    @click="logout"
    slot="end"
    size="large"
    class="logout"
  />
</template>

<script lang="ts">
import { logOutOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/vue'
import { useAppStore } from '@/store/app'
export default {
  name: 'Logout',
  data() {
    return {
      logOutOutline,
    }
  },
  methods: {
    async logout() {
      const appStore = useAppStore()
      appStore.setIgnoreBeforeUnload(true)
      this.$router.push({ name: 'SignOut' })
    },
  },
  components: {
    IonIcon,
  },
}
</script>

<style scoped>
ion-icon {
  cursor: pointer;
}
</style>
