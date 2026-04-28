<template>
  <ion-header :translucent="true" back>
    <ion-toolbar>
      <ion-icon :icon="menuOutline" slot="start" class="mobile" @click="$emit('toggle-menu')" />
      <div class="widget-container">
        <Logo />
        <Application v-if="
          authStore.hasAdditionalApplications
        " />
      </div>
      <div class="iconGroup" slot="end">
        <Profile />
        <Logout slot="end" />
      </div>
    </ion-toolbar>
  </ion-header>
</template>

<script lang="ts">
import { menuOutline } from 'ionicons/icons'
import { mapStores } from 'pinia'
import { isPlatform, modalController } from '@ionic/vue'
import { enterAnimation, leaveAnimation } from '@/utils/utils'
import { IonHeader, IonToolbar, IonIcon } from '@ionic/vue'
import Logo from '@/components/layout/header/shared/Logo.vue'
import Logout from '../shared/Logout.vue'
import Application from './../../../shared/Application.vue';
import { useAuthStore } from '@/store/auth'
import Profile from '@/components/shared/Profile.vue'

export default {
  name: 'DesktopHeader',
  props: {
    user: Object,
    title: String,
    navigatorType: Array<String>,
  },
  computed: {
    ...mapStores(useAuthStore)
  },
  data() {
    return {
      isPlatform: isPlatform,
      menuOutline,
      userLoaded: false,
    }
  },

  components: {
    Logo,
    Logout,
    IonHeader,
    IonToolbar,
    IonIcon,
    Application,
    Profile
  },

  async mounted() { },
}
</script>

<style scoped>
.header-md {
  box-shadow: none !important;
}

ion-toolbar:first-of-type {
  padding: 0.75rem 1.5rem 0.75rem 2.5rem !important;
  border-bottom: 0.0625rem solid #f5f5f5;
}

.iconGroup {
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  align-items: center;
}

.mobile {
  display: none;
}

.iconGroup {
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  align-items: center;
}

@media only screen and (max-width: 992px) {
  .desktop {
    display: none;
  }

  .mobile {
    display: block;
    font-size: 2.5rem;
    margin-right: 1rem;
  }

  ion-toolbar:first-of-type {
    padding: 0.75rem 1.5rem 0.75rem 0.5rem !important;
  }
}

ion-toolbar:last-of-type {
  padding: 0.25rem;
  background-color: #ffffff;
}

ion-toolbar {
  contain: none;
  overflow: visible !important;
  background-color: #ffffff;
}

ion-toolbar::part(toolbar-container) {
  contain: none !important;
  overflow: visible !important;
}

.widget-container {
  display: flex;
  align-items: center;
}
</style>
