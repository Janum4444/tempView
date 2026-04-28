<template>
    <ion-row v-if="viewMode === 'table'" class="ion-align-items-center account-merge-table-row" :data-testid="`${$options.name}-table-row-${request.id}`">
        <ion-col :data-title="$t('applicationId')" :data-testid="`${$options.name}-col-applicationId`">
            <span>{{ request.applicationId }}</span>
        </ion-col>
        <ion-col :data-title="$t('domain')" :data-testid="`${$options.name}-col-domain`">
            <span>{{ request.domain }}</span>
        </ion-col>
        <ion-col :data-title="$t('status')" :data-testid="`${$options.name}-col-status`">
            <div class="status-box">
                <ion-icon :icon="getIconMap(request.status)" :data-testid="`col-status-icon`" class="icon" :class="request.status" />
                <span class="statusLabel" :class="request.status">{{ $t(request.status) }}</span>
            </div>
        </ion-col>
        <ion-col :data-title="$t('mergeDate')" :data-testid="`${$options.name}-col-mergeDate`">
            <span>{{ request.mergeDate }}</span>
        </ion-col>
    </ion-row>

    <ion-card v-else-if="viewMode === 'card'" class="account-merge-card" :data-testid="`${$options.name}-card-${request.id}`">
        <ion-card-content>
            <ion-grid :fixed="true">
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-tenant`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('tenant') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">{{ request.tenant }}</ion-col>
                </ion-row>
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-username`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('username') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">{{ request.username }}</ion-col>
                </ion-row>
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-applications`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('applications') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">{{ request.applications }}</ion-col>
                </ion-row>
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-status`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('status') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">
                        <div class="status-box">
                            <ion-icon :icon="getIconMap(request.status)" class="icon" :class="request.status" />
                            <span class="statusLabel" :class="request.status">{{ $t(request.status) }}</span>
                        </div>
                    </ion-col>
                </ion-row>
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-mergeDate`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('mergeDate') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">{{ request.mergeDate }}</ion-col>
                </ion-row>
                <ion-row class="ion-align-items-center data-item-row" :data-testid="`${$options.name}-card-row-modified`">
                    <ion-col size="4" sm="4" class="data-item-label"><strong>{{ $t('modified') }}</strong></ion-col>
                    <ion-col size="4" sm="8" class="data-item-value">{{ request.modified }}</ion-col>
                </ion-row>
            </ion-grid>
        </ion-card-content>
    </ion-card>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { IonRow, IonCol, IonCard, IonCardContent, IonGrid, IonIcon } from '@ionic/vue';
import { alertCircleOutline, checkmarkCircleOutline, timerOutline } from 'ionicons/icons';

export default defineComponent({
    name: 'AccountMergeRow',
    components: {
        IonRow,
        IonCol,
        IonCard,
        IonCardContent,
        IonGrid,
        IonIcon
    },
    props: {
        request: {
            type: Object,
            required: true,
        },
        viewMode: {
            type: String,
            required: true,
            validator: (value: string) => ['table', 'card'].includes(value)
        }
    },
    setup() {
        const getIconMap = (status: string) => {
            const iconMap: { [key: string]: string } = {
                inProgress: timerOutline,
                complete: checkmarkCircleOutline,
                alert: alertCircleOutline,
            };
            return iconMap[status] || timerOutline;
        };

        return {
            getIconMap
        };
    }
});
</script>

<style scoped lang="scss">
.status-box {
    display: flex;
    align-items: center;
}
.status-box .icon {
    font-size: 20px;
    padding-right: 4px;
}
.statusLabel {
    align-self: center;
}
.inProgress { color: #ff9800 !important; }
.complete { color: #388e3c !important; }
.alert { color: #d32f2f !important; }

.account-merge-card {
    margin-bottom: 16px;
    &:last-of-type {
        margin-bottom: 0;
    }
}
.data-item-row {
  padding-top: 6px;
  padding-bottom: 6px;
}
.data-item-label {
  font-size: 0.85em;
  color: black;
  padding-right: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-bottom: 0px;
  strong {
    font-weight: 500;
  }
}
.data-item-value {
  text-align: right;
  font-size: 0.9em;
  word-break: break-word;
  padding-bottom: 0px;
  .status-box {
    justify-content: flex-end;
  }
}
ion-grid.tableGrid ion-row ion-col:last-child {
    text-align: left;
}
</style>