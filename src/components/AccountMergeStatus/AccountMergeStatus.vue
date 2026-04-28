<template>
  <ion-card>
    <ion-card-content>
      <ion-card-title>{{ $t('accountMergeStatus') }}</ion-card-title>

      <div class="status-row">
        <div>
          <p class="subtitle">{{ $t('mergedAccounts') }}</p>
        </div>
        <div class="status-badges">
          <div class="status-box in-progress">
            <ion-icon :icon="timerOutline" class="icon"></ion-icon>
            <span class="status-label">{{ $t('inProgressLabel') }}</span>
            <span class="count">{{
              accountSettingsStore.getStatusCounts?.inProgress
            }}</span>
          </div>
          <div class="status-box complete">
            <ion-icon :icon="checkmarkCircleOutline" class="icon"></ion-icon>
            <span class="status-label">{{ $t('completeLabel') }}</span>
            <span class="count">{{
              accountSettingsStore.getStatusCounts?.complete
            }}</span>
          </div>
          <div class="status-box alert">
            <ion-icon :icon="alertCircleOutline" class="icon"></ion-icon>
            <span class="status-label">{{ $t('alertLabel') }}</span>
            <span class="count">{{ accountSettingsStore.getStatusCounts?.alert }}</span>
          </div>
        </div>
        <ion-button class="add-account-btn" @click="addUserAccount()">
          {{ $t('addAnotherUserAccount') }}
        </ion-button>
      </div>
      <div>
        <div
          class="table-view-container ion-hide-sm-down"
          :data-testid="`${$options.name}-table-desktop`"
        >
          <ion-grid class="tableGrid">
            <ion-row
              class="headerRow ion-align-items-center"
              :data-testid="`${$options.name}-headerRow`"
            >
              <ion-col
                v-for="(field, index) in fields"
                :data-testid="`${$options.name}-column-${field}`"
                :key="index"
              >
                {{ $t(field) }}
              </ion-col>
            </ion-row>
            <AccountMergeRow
              v-for="request in requests"
              :key="`table-${request.id}`"
              :request="request"
              viewMode="table"
              :data-testid="`${$options.name}-table-item-${request.id}`"
            />
          </ion-grid>
        </div>

        <div
          class="card-list-container ion-hide-md-up"
          :data-testid="`${$options.name}-list-mobile`"
        >
          <AccountMergeRow
            v-for="request in requests"
            :key="`card-${request.id}`"
            :request="request"
            viewMode="card"
            :data-testid="`${$options.name}-card-item-${request.id}`"
          />
        </div>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts">
import { modalController } from '@ionic/vue'
import { alertCircleOutline, checkmarkCircleOutline, timerOutline } from 'ionicons/icons'
import AccountMergeRow from './AccountMergeRow.vue'
import { mapStores } from 'pinia'
import { useAccountSettingsStore } from '@/store/accountSettings'
import AccountsMergeModal from '../shared/AccountsMergeModal.vue'
import {
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonGrid,
  IonRow,
  IonCol,
  IonIcon,
  IonButton,
} from '@ionic/vue'

export default {
  name: 'AccountMergeStatus',
  components: {
    AccountMergeRow,
    IonCard,
    IonCardContent,
    IonCardTitle,
    IonGrid,
    IonRow,
    IonCol,
    IonIcon,
    IonButton,
  },
  data() {
    return {
      alertCircleOutline,
      checkmarkCircleOutline,
      timerOutline,
      fields: ['applicationId', 'domain', 'status', 'mergeDate'],
      requests: [],
    }
  },
  computed: {
    ...mapStores(useAccountSettingsStore),
  },
  methods: {
    async addUserAccount() {
      const modal = await modalController.create({
        component: AccountsMergeModal,
        cssClass: 'large',
        showBackdrop: true,
        componentProps: {
          close: () => modal.dismiss(),
          accrualCategories: this.accrualCategories,
        },
      })

      modal.present()
      modal.onDidDismiss().then(async () => {})
    },
  },
  async mounted() {
    await this.accountSettingsStore.getAllAccountMigrations()
    this.requests = this.accountSettingsStore.getAccountMerges
  },
}
</script>

<style scoped lang="scss">
.ion-card-content {
  padding: 24px;
}

ion-card-title {
  color: var(--ion-color-primary);
  margin-bottom: 24px;
}

.subtitle {
  font-weight: 500;
  font-size: 18px;
  margin-top: 16px;
  color: #000000;
}

.status-row {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  flex-wrap: wrap;
  div:nth-child(1) {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    flex: 1 1 auto;
  }
}

.status-box {
  display: flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 8px;
  border: 1px solid #ccc;
  font-size: 0.95rem;
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border-left-width: 12px;
  height: 33px;
  min-width: 200px;
}

.status-label {
  font-size: 14px;
  line-height: 24px;
  letter-spacing: 0px;
  vertical-align: middle;
  color: #000000cc;
}

.in-progress {
  border-color: #ffb74d;
  color: #ff9800;
}

.complete {
  border-color: #81c784;
  color: #388e3c;
}

.alert {
  border-color: #e57373;
  color: #d32f2f;
}

.status-box .icon {
  font-size: 20px;
  padding-right: 4px;
}

.status-badges {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  align-items: center;
}

.count {
  margin-left: auto;
  font-size: 14px;
  line-height: 24px;
  letter-spacing: 0px;
  color: #000000cc;
}

.add-account-btn {
  color: white;
  font-weight: 500;
  border-radius: 6px;
  height: 36px;
  font-size: 0.9rem;
}

.tableGrid {
  margin-top: 16px;
  --ion-grid-column-padding: 0px;
}

ion-grid.tableGrid ion-row ion-col:last-child {
  text-align: left;
}

.tableGrid {
  width: 100%;
}

.headerRow {
  background-color: var(--ion-color-light, #f4f5f8);
  font-weight: bold;
  border-bottom: 1px solid var(--ion-color-step-250, #d7d8da);
  ion-col {
    padding: 12px 8px;
    text-align: left;
  }
}

.card-list-container {
  padding-top: 8px;
}

@media only screen and (max-width: 820px) {
  .status-row {
    grid-template-columns: 1fr;
  }

  .status-badges {
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .status-box {
    width: 100%;
    justify-content: space-between;
  }

  .add-account-btn {
    margin-top: 16px;
    width: 100%;
  }
}
</style>
