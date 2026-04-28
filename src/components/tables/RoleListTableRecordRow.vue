<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="role.id"
    @click="handleView"
    :id="`hover-trigger-${role.id}`"
  >
    <ion-col
      v-for="column in columns"
      :key="column.id"
      class="left-padded"
      :data-title="column.displayName"
      :class="['column-' + column.field]"
    >
      <span class="col-value">
        {{ getColumnValue(column.field) }}
      </span>
    </ion-col>
    <ion-col size="8" size-md="0.5" data-title="Actions" class="actions-column">
      <ion-icon
        :icon="chevronForwardOutline"
        @click.stop="handleView"
        role="button"
        color="primary"
      ></ion-icon>
    </ion-col>
  </ion-row>
</template>

<script setup lang="ts">
import { IonRow, IonCol, IonIcon } from '@ionic/vue'
import { chevronForwardOutline } from 'ionicons/icons'
import { defineProps, defineEmits, PropType } from 'vue'
import { TableColumn } from '@/common/types' // adjust path if needed

const props = defineProps({
  role: {
    type: Object as PropType<any>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
})

const emits = defineEmits(['edit', 'view'])

const handleEdit = () => emits('edit', props.role)
const handleView = () => emits('view', props.role)

const getColumnValue = (field: string) => {
  switch (field) {
    case 'displayName':
      return props.role.displayName || props.role.name || ''
    case 'applications':
      return (
        props.role.applications
          ?.map((app: any) => app.displayName || app.name)
          .join(', ') || ''
      )
    case 'organizations':
      return (
        props.role.organizations
          ?.map((org: any) => org.displayName || org.name)
          .join(', ') || ''
      )
    default:
      return props.role[field] || ''
  }
}

defineExpose({
  emits,
  handleEdit,
  handleView,
})
</script>

<style scoped>
/* You can re-use your existing styles or adjust */
ion-col {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  --ion-grid-column-padding: 0rem;
  padding-top: 0.5rem;
}
ion-col.left-padded {
  padding-inline-start: 1rem; /* Works for both LTR and RTL */
}
ion-row {
  border: 0.0625rem solid #ced4da;
  cursor: pointer;
  background: #f9f9f9;
  margin-top: 0.53rem;
  border-radius: 0.1875rem;
  padding: 0.0001rem;
}
.table-body-row {
  cursor: pointer;
  transition: background-color 0.2s ease;
}
.table-body-row:hover {
  background-color: rgba(var(--ion-color-primary-rgb), 0.05);
}
.actions-column {
  justify-content: center;
}
</style>
