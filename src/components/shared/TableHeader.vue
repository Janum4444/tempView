<template>
  <ion-row class="headerRow">
    <ion-col v-if="props.selectAll" size="0.5" class="select-all" data-title="Select All">
      <ion-checkbox @ionChange="selectAll"></ion-checkbox>
    </ion-col>
    <ion-col
      class="header-column"
      v-for="column in props.columns"
      :key="column.id"
      :size="column.size.toString()"
      :data-testid="column.id + '-column-header'"
    >
      {{ column.displayName }}
      <button
        v-if="column.sortable"
        class="sort-button"
        @click="sortBy(column.field)"
        :data-testid="column.id + '-sort-button'"
        :class="{ active: props.sortField === column.field }"
      >
        <ion-icon :icon="swapVerticalOutline"></ion-icon>
      </button>
    </ion-col>
    <ion-col
      v-if="props.actionsColumn"
      size="0.5"
      class="actions-column"
      data-title="Actions"
    >
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { swapVerticalOutline, caretUpOutline, caretDownOutline } from 'ionicons/icons'
import { PropType } from 'vue'
import { IonRow, IonCol, IonIcon, IonCheckbox } from '@ionic/vue'

interface Column {
  id: string
  displayName?: string
  size?: number
  sortable?: boolean
  field?: string
}

const props = defineProps({
  columns: {
    type: Array as PropType<Column[]>,
    required: true,
  },
  actionsColumn: {
    type: Boolean,
    default: false,
  },
  selectAll: {
    type: Boolean,
    default: false,
  },
  sortField: {
    type: String,
    default: null,
  },
  sortOrder: {
    type: String,
    default: 'ASC',
  },
})

const emits = defineEmits(['update:sort', 'selectAll'])

const sortBy = (columnId: string) => {
  emits('update:sort', columnId)
}

const selectAll = (event) => {
  emits('selectAll', event.detail.checked)
}

const getSortIcon = (field: string) => {
  if (props.sortField !== field) {
    return swapVerticalOutline // Default unsorted icon
  }

  return props.sortOrder === 'ASC' ? caretUpOutline : caretDownOutline
}
</script>
<style scoped>
ion-col {
  text-align: left;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}
ion-grid.tableGrid ion-row ion-col.actions-column:last-child {
  align-items: flex-start;
}
ion-grid.tableGrid ion-row ion-col.actions-column:last-child {
  text-align: right;
}
ion-grid.tableGrid ion-row ion-col.actions-column:last-child {
  display: flex;
  flex-direction: column;
}
.sort-button {
  color: var(--ion-color-primary);
  width: 20px;
  height: 20px;
  background-color: transparent;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.sort-button:hover {
  opacity: 0.7;
}

.sort-button.active {
  color: var(--ion-color-primary);
  font-weight: bold;
}

.sort-button ion-icon {
  font-size: 20px;
}

.sort-button ion-icon.sorted {
  color: var(--ion-color-primary);
}
ion-icon {
  font-size: 1.25rem;
}
@media only screen and (max-width: 768px) {
  ion-grid.tableGrid ion-row.headerRow {
    display: none !important;
  }
}
</style>
