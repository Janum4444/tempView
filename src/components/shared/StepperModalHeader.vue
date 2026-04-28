<template>
  <ion-header>
    <ion-toolbar>
      <div class="modal-header-flex">
        <ion-title class="modal-title">{{ title }}</ion-title>

        <div class="progress-steps">
          <div
            v-for="(step, idx) in steps"
            :key="step.label"
            class="step"
            :class="{
              active: currentStep === idx + 1,
              previous: idx + 1 < currentStep,
              complete: currentStep > idx + 1,
            }"
          >
            <div class="step-circle">
              <ion-icon
                v-if="currentStep === idx + 1"
                :icon="arrowForward"
                class="step-icon"
              />

              <span v-else>{{ idx + 1 }}</span>
            </div>
            <span class="step-label">{{ step.label }}</span>
            <div v-if="idx < steps.length - 1" class="step-line"></div>
          </div>
        </div>

        <ion-icon
          :icon="closeOutline"
          @click="$emit('close')"
          class="close-btn"
          role="button"
        ></ion-icon>
      </div>
    </ion-toolbar>
  </ion-header>
</template>

<script>
import { IonHeader, IonToolbar, IonTitle, IonButton, IonIcon } from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import { arrowForward } from 'ionicons/icons'
export default {
  name: 'StepperModalHeader',
  props: {
    title: {
      type: String,
      default: 'Stepper Modal',
    },
    steps: {
      type: Array,
      required: true,
    },
    currentStep: {
      type: Number,
      required: true,
    },
  },
  emits: ['close'],
  components: {
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButton,
    IonIcon,
  },
  data() {
    return {
      closeOutline,
      arrowForward,
    }
  },
}
</script>

<style scoped>
.modal-title {
  font-size: 1.5rem;
  font-weight: 500;
  font-family: 'Poppins', sans-serif;
  min-width: 25rem;
  display: block;
}
.modal-header-flex {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 4rem;
}

.progress-steps {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
}

.close-btn {
  margin-left: auto;
}

.step {
  display: flex;
  align-items: center;
  position: relative;
}

.step-circle {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background-color: transparent;
  border: 1px solid #757575;
  color: #757575;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
  font-size: 1.5rem;
}

.step.active .step-circle {
  background-color: #006c93;
  color: white;
  border-color: #006c93;
}
.step.complete .step-circle {
  background-color: #399ca9;
  color: white;
  border-color: #399ca9;
}
.step.complete .step-label {
  color: #399ca9;
}
.step.previous .step-circle {
  background-color: #399ca9;
  color: white;
}

.step-icon {
  font-size: 2.25rem;
  color: white;
  width: 2.25rem;
  height: 2.25rem;
  background: none !important;
  padding: 0;
  margin: 0;
}

.step-label {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
  font-size: 1rem;
  font-weight: 400;
  color: #757575;
}

.step.active .step-label {
  color: #006c93;
  font-weight: 500;
}

.step-line {
  width: 1.25rem;
  height: 0.125rem;
  background-color: #757575;
  margin-right: 0.5rem;
}
.close-btn {
  font-size: 1.5rem;
  cursor: pointer;
}
</style>
