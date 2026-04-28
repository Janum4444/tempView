<template>
  <keep-alive>
    <asure-app-widget
      :access_token="access_token"
      :application-id="applicationId"
      :open_external="true"
      :application_identity_id="applicationIdentityId"
    />
  </keep-alive>
</template>

<script lang="ts">
import { mapStores } from 'pinia'
import { useAuthStore } from '@/store/auth'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { FeatureFlags } from '@/common/FeatureFlags'
export default {
  name: 'Application',
  data() {
    return {
      isOpen: false,
      access_token: '',
      applicationId: '',
      FeatureFlags,
      applicationIdentityId: '',
    }
  },
  computed: {
    ...mapStores(useAuthStore),
    ...mapStores(useVendorFeatureFlags),
  },
  watch: {
    'authStore.userInfo.sub': {
      immediate: true,
      async handler(newValue) {
        if (newValue) {
          this.access_token = useAuthStore().getAccessToken
          this.applicationId =
            this.authStore.userInfo['custom:asure'].applicationClientId
          this.applicationIdentityId = this.authStore.getApplications?.find(
            (obj) => obj.clientId === this.applicationId
          )?.id
        }
      },
    },
  },
}
</script>

<style scoped>
ion-title div {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 1rem;
}
asure-app-widget {
  height: 40px;
  width: 40px;
  display: block;
  margin-left: 1rem;
}
@media only screen and (max-width: 600px) {
  asure-app-widget {
    margin-left: 0.3rem;
  }
}
</style>
