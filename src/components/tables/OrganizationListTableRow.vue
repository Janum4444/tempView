<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="organization.id"
    @click="navigateToOrganization(organization.id)"
    :id="`hover-trigger-${organization.id}`"
  >
    <ion-col
      v-for="column in columns"
      :key="column.id"
      size="8"
      :size-md="column.size.toString()"
      :data-title="column.displayName"
      :class="['column-' + column.field]"
      ><span class="col-value">
        {{ displayField(column.field) }}
      </span>
    </ion-col>

    <ion-col size="8" size-md="0.5" data-title="Actions" class="actions-column">
      <ion-icon
        :icon="chevronForwardOutline"
        @click.stop="navigateToOrganization(organization.id)"
        role="button"
        color="primary"
      ></ion-icon>
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonButton, IonIcon } from '@ionic/vue'

import { chevronForwardOutline } from 'ionicons/icons'

import { defineProps, PropType } from 'vue'

import { TableColumn } from '@/common/types'
import { useOrganizationsStore } from '@/store/organizations'
import { useAppStore } from '@/store/app'

import router from '@/router'

const props = defineProps({
  organization: {
    type: Object as PropType<any>,

    required: true,
  },

  columns: {
    type: Array as PropType<TableColumn[]>,

    required: true,
  },
})

const navigateToOrganization = async (organizationId: string) => {
  // set currentOrganization
  useOrganizationsStore().setCurrentOrganization(props.organization)

  // Implement navigation logic to organization details page
  useAppStore().setLoading(true)
  const orgStore = useOrganizationsStore()
  await orgStore.fetchOrganizationsById(organizationId).then(() => {
    router.push({ name: 'OrganizationDetail', params: { id: organizationId } })
  })
  useAppStore().setLoading(false)
}
const displayField = (field: string) => {
  if (field === 'metadata') {
    const metadata = props?.organization[field]
    if (Array.isArray(metadata) && metadata.length > 0) {
      return metadata
        .map((item: { key: string; value: string }) => `${item.key}: ${item.value}`)
        .join(', ')
    }
    return '-'
  }
  if (field === 'classification') {
    // replace tenant with Domain, virtualTenant with Environment, client with Client, company with Company
    return (
      props.organization[field]
        ?.replace('tenant', 'Domain')
        .replace('virtualTenant', 'Tenant')
        .replace('client', 'Client')
        .replace('company', 'Company') || '-'
    )
  }
  return props.organization[field] || '-'
}

function getFieldValue(obj: any, path: string) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}
</script>

<style scoped>
ion-col {
  overflow: hidden;

  text-overflow: ellipsis;

  white-space: nowrap;

  position: relative;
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

  /* Exception for avatar column */

  .column-avatar {
    justify-content: flex-end;
  }

  .column-avatar:before {
    content: none;
  }

  /* Styling for status column */

  .column-active {
    justify-content: space-between;
  }

  .column-active .status {
    justify-content: flex-end;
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

  /* Ensure specific column styling */

  .column-avatar {
    display: flex;

    justify-content: center;

    align-items: center;
  }

  .column-active .status {
    margin-left: auto;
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
</style>
