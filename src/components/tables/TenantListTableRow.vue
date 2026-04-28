<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="tenant.id"
    @click="navigateToTenant(tenant.id)"
    :id="`hover-trigger-${tenant.id}`"
  >
    <ion-col
      v-for="column in columns"
      :key="column.id"
      size="8"
      :size-md="column.size.toString()"
      :data-title="column.displayName"
      :class="[
        'column-' + column.field,
        column.field === 'actions' ? 'actions-column' : '',
      ]"
    >
      <template v-if="column.field !== 'actions'">
        <span class="col-value">
          {{ tenant[column.field] }}
        </span>
      </template>
      <template v-else>
        <ion-icon
          :icon="chevronForwardOutline"
          @click.stop="navigateToTenant(tenant.id)"
          role="button"
          color="primary"
        ></ion-icon>
      </template>
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonButton, IonIcon, IonAvatar } from '@ionic/vue'
import { chevronForwardOutline, ellipse } from 'ionicons/icons'
import { defineProps, PropType, computed } from 'vue'
import { TableColumn, TenantRow } from '@/common/types'
import { useTenantsStore } from '@/store/tenants'
import router from '@/router'

const props = defineProps({
  tenant: {
    type: Object as PropType<TenantRow>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
})

const navigateToTenant = async (tenantId: string) => {

  const tenantsStore = useTenantsStore()

  await tenantsStore.getTenantByTenantId(tenantId).then(() => {
    router.push({ name: 'TenantDetailPage', params: { id: tenantId } })
  })
}
</script>
<style scoped>
ion-col {
  min-width: 0; /* Allow shrinking */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}
.actions-column {
  justify-content: center;
  align-items: center;
  padding: 0;
}

/* Mobile responsive styling */
@media (max-width: 768px) {
  .table-body-row {
    display: flex;
    flex-direction: column;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--ion-color-light-shade);
    margin-bottom: 0.5rem;
    border-radius: 8px;
  }

  ion-col {
    display: flex;
    width: 100%;
    text-align: right;
    justify-content: space-between;
    align-items: center;
    white-space: normal;
    border-bottom: 1px solid var(--ion-color-light-shade);
  }

  ion-col:before {
    content: attr(data-title);
    font-weight: 600;
    margin-right: 1rem;
    text-align: left;
    color: var(--ion-color-medium);
  }

  .col-value {
    display: inline-block;
    text-align: right;
  }
  ion-col {
    min-width: 0; /* Allow shrinking */
  }

  /* Actions column needs special treatment */
  .actions-column {
    border-bottom: none;
    justify-content: center;
  }

  .actions-column:before {
    content: none;
  }

  /* Add some spacing between rows when in mobile view */
  ion-row + ion-row {
    margin-top: 1rem;
  }

  /* Additional general styling */
  .table-body-row {
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .table-body-row:hover {
    background-color: rgba(var(--ion-color-primary-rgb), 0.05);
  }

  /* Improve spacing on mobile */
  ion-col:last-of-type {
    margin-bottom: 0;
  }

  /* Make the row more visually appealing with some shadow */
  .table-body-row {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  /* Add hover effect */
  .table-body-row:active {
    background-color: rgba(var(--ion-color-primary-rgb), 0.1);
  }
  ion-grid.tableGrid ion-row ion-col {
    padding: 0.5rem 1rem !important;
  }
}
ion-grid.tableGrid ion-row ion-col {
    padding: 0.5rem 1rem !important;
}
</style>
