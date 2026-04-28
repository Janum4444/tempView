<template>
  <ion-menu-toggle menu="profile" id="userProfile" :auto-hide="false" data-testid="openMenu">
    <ion-avatar>
      <p>
        {{ authStore?.firstName?.charAt(0) }}{{ authStore?.lastName?.charAt(0) }}
      </p>
    </ion-avatar>
    <div class="ionic-text-start native-menu-toggle-label">
      <h1>{{ authStore?.firstName }} {{ authStore?.lastName }}</h1>
      <p class="ion-no-padding ion-no-margin text-small">Identity Management</p>
    </div>
    <ion-icon class="menu" :icon="menuOutline" v-if="$platform === 'Native'" />
  </ion-menu-toggle>
</template>

<script lang="ts">
import { mapStores } from 'pinia'
import { useAuthStore } from '@/store/auth'
import { menuOutline } from 'ionicons/icons'
import { useAppStore } from '@/store/app'
import { IonAvatar, IonIcon, IonMenuToggle } from '@ionic/vue'

export default {
  name: 'Profile',
  setup() {
    const appStore = useAppStore()
    return { appStore }
  },
  data() {
    return {
      avatarFontColors: {
        ae: '#755017',
        fj: '#610004',
        ko: '#006C93',
        pt: '#213265',
        uz: '#00516C',
      },
      avatarBackgroundColors: {
        ae: '#f7cd84',
        fj: '#FFC0C2',
        ko: '#85F1FF',
        pt: '#A8BCF9',
        uz: '#8DE1FF',
      },
      menuOutline,
      $platform: 'Web', // Define $platform with a default value
    }
  },
  components: {
    IonAvatar,
    IonIcon,
    IonMenuToggle,
  },
  computed: {
    ...mapStores(useAuthStore),
    fontColor: function () {
      // if firstName?.charAt(0) is between a and e
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'a' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'e'
      ) {
        return this.avatarFontColors.ae
      }
      // if firstName?.charAt(0) is between f and j
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'f' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'j'
      ) {
        return this.avatarFontColors.fj
      }
      // if firstName?.charAt(0) is between k and o
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'k' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'o'
      ) {
        return this.avatarFontColors.ko
      }
      // if firstName?.charAt(0) is between p and t
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'p' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 't'
      ) {
        return this.avatarFontColors.pt
      }
      // if firstName?.charAt(0) is between u and z
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'u' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'z'
      ) {
        return this.avatarFontColors.uz
      }
    },
    backgroundColor: function () {
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'a' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'e'
      ) {
        return this.avatarBackgroundColors.ae
      }
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'f' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'j'
      ) {
        return this.avatarBackgroundColors.fj
      }
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'k' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'o'
      ) {
        return this.avatarBackgroundColors.ko
      }
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'p' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 't'
      ) {
        return this.avatarBackgroundColors.pt
      }
      if (
        this.authStore?.firstName?.charAt(0).toLowerCase() >= 'u' &&
        this.authStore?.firstName?.charAt(0).toLowerCase() <= 'z'
      ) {
        return this.avatarBackgroundColors.uz
      }
    },
    ...mapStores(useAppStore),
  },
}
</script>

<style scoped lang="scss">
ion-menu-toggle {
  display: flex;
  align-items: center;
  gap: 1rem;

  &.userOnly {
    pointer-events: none;
  }
}

ion-avatar {
  --border-radius: 50%;
  max-height: 3rem;
  max-width: 3rem;
  font-size: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: v-bind(backgroundColor);
  color: v-bind(fontColor);
}

#userProfile {
  height: 100%;
  margin: 0;
  text-align: left;
  padding: 0 1.5rem;

  @media only screen and (max-width: 600px) {
    padding: 0 0.5rem;
  }
}

#userProfile h1 {
  font-size: 1.25rem;
  margin: 0;
  padding: 0;
  line-height: 1.5rem;
}

.text-small {
  font-size: 0.875rem;
  padding-top: 0.25rem;
  line-height: 1rem;
}

@media screen and (max-width: 600px) {
  .native-menu-toggle-label {
    display: none;
  }

  ion-avatar {
    font-size: 1rem;
  }
}

.native ion-avatar {
  height: 2rem;
  width: 2rem;
}

ion-icon {
  font-size: 2rem;
}
</style>
