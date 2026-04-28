<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="migration.id"
    :id="`hover-trigger-${migration.id}`"
  >
    <ion-col
      v-for="(column, index) in columns"
      :key="column.id"
      :size-md="column.size.toString()"
      :data-title="column.displayName"
      :class="['column-' + column.field]"
    >
      <span
        v-if="column.field == 'jitStartDate' || column.field == 'jitTerminationDate'"
        :class="['col-value', 'date-column']"
        class="col-value"
      >
        {{ formatDate(migration[column.field]) }} </span
      ><span v-else class="col-value"> {{ migration[column.field] }}</span>
    </ion-col>

    <ion-col
      size="1"
      data-title="Actions"
      class="actions-column ion-justify-self-end"
      :class="['column-actions']"
    >
      <ion-button
        fill="clear"
        @click.stop="openMigrationModal(migration.id)"
        class="ion-justify-end align-right"
        size="small"
      >
        <ion-icon :icon="chevronForwardOutline"></ion-icon>
      </ion-button>
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonButton, IonIcon } from '@ionic/vue'
import { chevronForwardOutline } from 'ionicons/icons'
import { defineProps, PropType } from 'vue'
import { TableColumn } from '@/common/types'
import { modalController } from '@ionic/vue'
import EditMigrationModal from '@/components/modals/migration/EditMigrationModal.vue'

const props = defineProps({
  migration: {
    type: Object as PropType<any>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
  colType: {
    type: String as PropType<any>,
    required: false,
  },
})

const formatDate = (dateString: string) => {
  const rawDate = new Date(dateString)
  const month = rawDate.getUTCMonth() + 1
  const formattedMonth = month < 10 ? '0' + month : String(month)
  const day = rawDate.getUTCDate()
  const formattedDay = day < 10 ? '0' + day : String(day)
  const year = String(rawDate.getUTCFullYear())
  return `${formattedMonth}/${formattedDay}/${year}`
}
const openMigrationModal = async (migrationId: string) => {
  const modal = await modalController.create({
    component: EditMigrationModal,
    cssClass: 'large',
    backdropDismiss: false,
    componentProps: { mode: 'modify', migration: props.migration },
  })
  await modal.present()
}
</script>

<style scoped>
ion-col {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}
</style>
