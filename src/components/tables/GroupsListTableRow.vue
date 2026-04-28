<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="group.id"
    :id="`hover-trigger-${group.id}`"
     @click="router.push({ name: 'GroupDetail', params: { id: group.id } })"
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
          {{ group[column.field] }}
        </span>
      </template>
      <template v-else>
        <ion-icon :icon="chevronForwardOutline" role="button" color="primary"></ion-icon>
      </template>
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonIcon } from '@ionic/vue'
import { chevronForwardOutline } from 'ionicons/icons'
import { defineProps, PropType } from 'vue'
import { GroupRow, TableColumn } from '@/common/types'
import router from '@/router'

defineProps({
  group: {
    type: Object as PropType<GroupRow>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
})
</script>
<style scoped></style>
