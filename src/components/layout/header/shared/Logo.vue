<template>
  <div id="main-header-logo">
    <img alt="Payroll Logo" :src="appLogo" />
  </div>
</template>

<script lang="ts">
import { mapStores } from 'pinia'
export default {
  name: 'Logo',
  data() {
    return {
      logo: '',
    }
  },
  computed: {
    appLogo() {
      let url = ''
      url = '../../../../assets/images/AsureLogoBlack.svg'
      return new URL(url, import.meta.url).href
    },
  },
}
</script>

<style scoped lang="scss">
#main-header-logo {
  background-color: var(--ion-color-step-950);
  img {
    height: 2.8rem;
  }
}
</style>
