<template>
  <ion-row class="step-indicator">
    <div v-for="(step, index) in steps" :key="index" class="step-item">
      <div
        class="step-circle"
        :class="{
          active: currentStep === index + 1,
          completed: currentStep > index + 1,
        }"
      >
        <template v-if="currentStep === index + 1">
          <ion-icon :icon="arrowForwardOutline" />
        </template>
        <template v-else>
          {{ index + 1 }}
        </template>
      </div>
      <div
        class="step-label"
        :class="{
          active: currentStep === index + 1,
          completed: currentStep > index + 1,
        }"
      >
        {{ step }}
      </div>
      <div v-if="index < steps.length - 1" class="step-line"></div>
    </div>
  </ion-row>
</template>

<script>
import { arrowForwardOutline } from 'ionicons/icons'
import { IonIcon, IonRow } from '@ionic/vue'

export default {
  components: {
    IonIcon,
    IonRow,
  },
  data() {
    return {
      currentStep: 2,
      steps: [],
      arrowForwardOutline,
    }
  },
  created() {
    this.steps = [this.$t('profile'), this.$t('applications'), this.$t('summary')]
  },
}
</script>

<style scoped>
.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: calc(100% - 11.875rem);
}

.step-item {
  display: flex;
  align-items: center;
}

.step-circle {
  width: 1.875rem;
  height: 1.875rem;
  border-radius: 50%;
  border: 2px solid #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-weight: bold;
  background-color: #fff;
}

.step-circle.active {
  background-color: #006c93;
  color: white;
  border-color: #006c93;
  font-size: 1.625rem;
}

.step-circle.completed {
  background-color: #399ca9;
  color: white;
  border-color: #399ca9;
}

.step-label {
  margin-left: 0.5rem;
  color: #757575;
  font-weight: 500;
  font-size: 0.938rem;
  line-height: 1rem;
}

.step-label.active {
  color: #006c93;
  font-weight: bold;
}

.step-label.completed {
  color: #399ca9;
}

.step-line {
  width: 1rem;
  height: 2px;
  background-color: #757575;
  margin: 0 0.5rem;
}
</style>
