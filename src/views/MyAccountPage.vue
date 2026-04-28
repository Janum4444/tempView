<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div id="page-content">
        <ion-breadcrumbs>
          <ion-breadcrumb class="breadcrumbColor">{{
            $t('myAccount.title')
          }}</ion-breadcrumb>
        </ion-breadcrumbs>
        <p class="subtitle">{{ $t('viewApp') }}</p>
      </div>
        <ion-card class="main-card">
          <ion-card-content>
            <ion-grid>
              <ion-row>
                <ion-col size="8" size-md="4" size-lg="4">
                  <AccountUserInfo :userInfo="userInfo" v-if="userInfo.firstName" />
                </ion-col>
                <ion-col size="8" size-md="4" size-lg="4">
                  <AccountSecurity :userInfo="userInfo" v-if="userInfo.firstName" />
                </ion-col>
              </ion-row>
              <ion-row >
                <ion-col size="8">
                 <AccountMergeStatus />
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts">
import { mapStores } from 'pinia'
import { useAuthStore } from '@/store/auth'
import AccountSecurity from '@/components/account-security/AccountSecurity.vue'
import AccountUserInfo from '@/components/account-security/AccountUserInfo.vue'
import { useAppStore } from '@/store/app'
import AccountMergeStatus from '@/components/AccountMergeStatus/AccountMergeStatus.vue'
import { IonBreadcrumb, IonBreadcrumbs, IonCard, IonCardContent, IonCol, IonContent, IonGrid, IonPage, IonRow } from '@ionic/vue'

export default {
  data() {
    return {
      userInfo: {} as any,
    }
  },
  components: {
    AccountSecurity,
    AccountUserInfo,
    AccountMergeStatus,
    IonPage,
    IonContent,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonBreadcrumbs,
    IonBreadcrumb,
  },
  computed: {
    ...mapStores(useAuthStore),
    ...mapStores(useAppStore),
    parentPage() {
     if (this.appStore.userOnly) {
        return '/accountsettings'
      } else {
        return 'home'
      }
    },
  },
  methods: {},
  async created() {
    this.userInfo = this.authStore.accountInformation
  },
}
</script>
<style scoped lang="scss">
.main-card {
  padding: 0px;
  height: auto;
  background-color: transparent;
  box-shadow: none;
}
ion-app.ios > ion-router-outlet > .ion-page {
  top: 7rem !important;
}

@media only screen and (max-width: 800px) {
  .margin {
    margin-top: 6.25rem;
  }
}
</style>
