<template>
  <ion-card>
    <ion-card-header>
      <h4>{{ $t('applications') }}</h4>
      <p class="ion-padding-bottom ion-text-sm subtitle">
        {{ props.subtitle }}
      </p>
    </ion-card-header>
    <ion-card-content>
      <ion-grid>
        <ion-row>
          <ion-col size="8" size-md="4" v-for="(app, index) in props.applications" :key="index">
            <ApplicationSelectionItem
              :label="app.displayName"
              :key="app.id"
              :icon="IconMap[app.id]"
              :checked="props.selectedApplications.some(selectedApp => selectedApp.id === app.id)"
              :id="app.id"
              @checkedChange="onChecked"
            />
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-card-content>
  </ion-card>
</template>

<script lang="ts" setup>
import {
  IonGrid,
  IonRow,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCol,
} from '@ionic/vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
import { IconMap } from '@/common/Applications'
import { ref } from 'vue'

const props = defineProps({
  applications: {
    type: Array<any>,
    required: true,
  },
  selectedApplications: {
    type: Array<any>,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
})
const emit = defineEmits(['checkedChange'])

const onChecked = (id: string, checked: boolean) => {
  const appIndex = props.applications.findIndex((app) => app.id === id)
  if (appIndex !== -1) {
    // Create a copy of the applications array to avoid mutating props
    const updatedApplications = [...props.applications]
    updatedApplications[appIndex] = { ...updatedApplications[appIndex], added: checked }
    emit('checkedChange', updatedApplications)
  }
}
</script>

<style scoped>
.subtitle {
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.75rem;
  letter-spacing: 0;
  margin: 0;
}
h4 {
  font-weight: 400;
  font-size: 1.25rem;
  line-height: 1.5rem;
  letter-spacing: 0px;
  color: #000000cc;
}
</style>
