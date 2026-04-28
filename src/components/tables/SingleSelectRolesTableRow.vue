<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="role.id"
    :id="`hover-trigger-${role.id}`"
  >
    <template v-for="column in columns" :key="column.id">
      <ion-col v-if="column.field === 'toggle'" :size="column.size.toString()">
        <div class="table-cell toggle-cell">
          <div class="toggle-container">
            <ion-radio :value="role" @ionSelect="$emit('selected', role)" />
          </div>
        </div>
      </ion-col>

      <ion-col v-else :size="column.size.toString()">
        <span
          @mouseover="hovering = true"
          @mouseleave="hovering = false"
        >
          {{
            column.field === 'organizationDisplayName'
              ? role.organizationDisplayName
              : role[column.field]
          }}
        </span>
      </ion-col>
    </template>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonRadio } from '@ionic/vue'
import { defineProps, PropType, ref, computed, onMounted } from 'vue'
import type { TableColumn } from '@/common/types'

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

const emits = defineEmits(['selected'])

const hovering = ref(false)


const organizationNames = computed(() => {
  return props.role?.organizations?.map((org: any) => org.name).join(', ')
})
</script>

<style scoped>
ion-grid.tableGrid ion-row {
  padding: 0.5rem 0.75rem;
}
.toggle-container {
  display: flex;
  overflow: hidden;
  width: fit-content;
  /* slight padding so the radio aligns nicely within the pill */
  padding: 0.25rem 0.5rem;
}

.toggle-btn {
  font-size: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.375rem 0.75rem;
  border: none;
  cursor: pointer;
  outline: none;
}

.toggle-btn.yes {
  padding: 0.375rem 0.5rem;
}
.toggle-btn.yes.active {
  background-color: #59a40f;
  color: white;
}

.toggle-btn.no.active {
  background-color: #a50b11;
  color: white;
}

.toggle-btn.inactive {
  background-color: white;
  color: #757575;
}

ion-grid.tableGrid ion-row ion-col:last-child {
  text-align: left;
  overflow: ellipsis;
  white-space: nowrap;
  text-overflow: ellipsis;
}
ion-col span {
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
