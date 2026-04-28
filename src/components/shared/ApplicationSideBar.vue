<template>
  <ion-list lines="none">
    <template v-for="(section, index) in applicationSteps" :key="index">
      <div
        class="item left-panel-titles"
        :class="activeStep === section.id ? 'selected-item' : ''"
        @click.stop="
          () => {
            if (section.complete || props.mode === 'modify') {
              emit('navigateToStep', section.name)
            }
          }
        "
      >
        <div>{{ $t(section.name) }}</div>
      </div>
    </template>
  </ion-list>
</template>

<script setup lang="ts">
import { ApplicationStep } from '@/common/types'
import { IonItem, IonLabel, IonList } from '@ionic/vue'
const props = defineProps({
  activeStep: {
    type: String,
  },
  applicationSteps: {
    type: Array as () => Array<ApplicationStep>,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'create',
  },
})
const emit = defineEmits(['navigateToStep'])
</script>

<style scoped lang="scss">
ion-list {
  background: transparent;
  padding: 0;
  margin: 0;
}

div.item {
  border-width: 0px 0px 0px 4px;
  border-style: solid;
  border-color: #888888;
  margin-bottom: 0.25rem;
  font-size: 1rem;
  color: #888888;
}
div.item div {
  margin-left: 1rem;
  border-bottom: 1px solid #888888;
  width: 100%;
  height: 100%;
  padding: 0.5rem 0;
}

div.item.selected-item {
  border-color: #006c93;
  div {
    color: #006c93;
    font-size: 1.25rem;
    font-weight: 500;
  }
}
</style>
