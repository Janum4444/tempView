<template>
  <nav :class="['navigationWrapper mobile-menu', { open: isOpen }]">
    <ion-icon
      :icon="closeOutline"
      slot="end"
      class="close-icon mobile"
      @click="$emit('close')"
    />
    <ul>
      <template v-for="page in filteredPages" :key="page.pageKey">
        <li
          @click="$router.push({ name: page.pageKey })"
          :class="{ active: currentPage === page.pageKey }"
          v-if="authStore.hasPermissionsForOrganization(page.permissions, null)"
        >
          <ion-icon :src="page.iconName" v-if="currentPage != page.pageKey" />
          <ion-icon :src="page.activeIconName" v-else />
          <span class="title">{{ page.pageName }}</span>
        </li>
      </template>
    </ul>
  </nav>
</template>

<script lang="ts" setup>
defineProps({
  isOpen: {
    type: Boolean,
    default: false, // Controls whether the menu is open or closed
  },
})
const name = 'DesktopMenu'
import { closeOutline } from 'ionicons/icons'
import { IonIcon } from '@ionic/vue'
import { ref, watch, computed } from 'vue'
import { UserPermission } from '@/common/types'
import { useAuthStore } from '@/store/auth'
import i18n from '@/locale/i18n'
import router from '@/router'
import { useVendorFeatureFlags } from '@/store/vendorFlags'
import { UserFeatureFlags } from '@/common/FeatureFlags'
import {
  person,
  personOutline,
  people,
  peopleOutline,
  gitNetwork,
  gitNetworkOutline,
  idCard,
  idCardOutline,
  shieldCheckmark,
  shieldCheckmarkOutline,
  settings,
  settingsOutline,
  apps,
  appsOutline,
  business,
  businessOutline,
} from 'ionicons/icons'
import { User } from 'oidc-client-ts'
const currentPage = ref(router.currentRoute.value.name as string)
watch(
  () => router.currentRoute.value.name,
  (newPage) => {
    currentPage.value = newPage as string
  }
)
const t = i18n.global.t
const pages = [
  {
    pageKey: 'Home',
    pageName: t('users'),
    iconName: personOutline,
    activeIconName: person,
    permissions: [
      'identity:user.write',
      'identity:user',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: null,
  },
  {
    pageKey: 'Roles',
    pageName: t('roles'),
    iconName: idCardOutline,
    activeIconName: idCard,
    permissions: [
      'identity:role.write',
      'identity:role',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.RolePage,
  },
  {
    pageKey: 'Organizations',
    pageName: t('organizations'),
    iconName: gitNetworkOutline,
    activeIconName: gitNetwork,
    permissions: [
      'identity:organizations.write',
      'identity:organizations',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.OrganizationPage,
  },
  {
    pageKey: 'Groups',
    pageName: t('groupList'),
    iconName: peopleOutline,
    activeIconName: people,
    permissions: [
      'identity:groups.write',
      'identity:groups',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.GroupPage,
  },
  {
    pageKey: 'Tenants',
    pageName: t('tenants'),
    iconName: businessOutline,
    activeIconName: business,
    permissions: [
      'identity:tenants.write',
      'identity:tenants',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.TenantPage,
  },
  {
    pageKey: 'Applications',
    pageName: t('applications'),
    iconName: appsOutline,
    activeIconName: apps,
    permissions: [
      'identity:application.write',
      'identity:application',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.ApplicationPage,
  },
  {
    pageKey: 'Account_Security',
    pageName: t('accountSecurity.accountSecurity'),
    iconName: shieldCheckmarkOutline,
    activeIconName: shieldCheckmark,
    permissions: [
      'identity:security.write',
      'identity:security',
      'identity',
      'identity.write',
    ] as UserPermission[],
    featureFlag: UserFeatureFlags.SecurityPage,
  },
  {
    pageKey: 'Jit',
    pageName: 'JIT Management',
    iconName: settingsOutline,
    activeIconName: settings,
    permissions: ['identity', 'identity.write'] as UserPermission[],
    featureFlag: UserFeatureFlags.JitPage,
  },
]
const authStore = useAuthStore()
const vendorFeatureFlagsStore = useVendorFeatureFlags()

const filteredPages = computed(() => {
  // Only show pages if featureFlag is null or enabled
  return pages.filter(
    (page) =>
      !page.featureFlag ||
      vendorFeatureFlagsStore.isFeatureEnabled(page.featureFlag) === 'on'
  )
})
</script>
<style scoped>
.navigationWrapper {
  background-color: #292d35;
  height: 100%;
  min-height: 100vh;
  align-self: stretch;
  width: 240px;
}
.active {
  color: #000000;
  background-color: #47c3d3;
}
ul {
  list-style-type: none;
  padding: 0;
  margin: 2rem 0 0 0;
  color: #ffffff;
}
li {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 1rem 1rem;
  margin: 0;
  gap: 1rem;
  cursor: pointer;
  border-width: 2px 0;
  border-style: solid;
  border-color: transparent;
}
li:hover {
  border-color: #47c3d3;
}
ion-icon {
  font-size: 1.25rem;
}
.title {
  flex: 2;
}
.mobile-menu {
  position: static;
}

@media only screen and (max-height: 400px) {
  ul {
    max-height: calc(100vh - 100px);
    overflow-y: scroll;
  }
}

@media only screen and (min-width: 993px) {
  .mobile {
    display: none;
  }
}

@media only screen and (max-width: 992px) {
  .mobile-menu {
    position: fixed;
    top: 0;
    left: 0;
    width: 300px;
    height: 100%;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.2);
    transform: translateX(-100%);
    transition: transform 0.5s ease-in-out;
    z-index: 999;
    overflow-y: auto;
  }

  .close-icon {
    cursor: pointer;
    color: white;
  }
  .mobile-menu.open {
    transform: translateX(0); /* Slide into view */
  }
}
</style>
