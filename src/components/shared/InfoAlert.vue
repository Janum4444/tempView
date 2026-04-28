<template>
  <ion-item class="info-alert">
    <ion-icon
      :icon="icon || informationCircleOutline"
      slot="start"
      color="primary"
    ></ion-icon>
    <ion-label>
      <p>{{ message }}</p>
    </ion-label>
  </ion-item>
</template>

<script lang="ts">
import { IonItem, IonIcon, IonLabel } from '@ionic/vue'

import { informationCircleOutline } from 'ionicons/icons'

export default {
  name: 'InfoAlert',

  components: {
    IonItem,
    IonIcon,
    IonLabel,
  },
  props: {
    message: {
      type: String,
      required: true, // Ensure the parent provides this prop
    },
    icon: {
      type: String,
      required: false, // Optional prop for a custom icon
      default: null, // Default to null if not provided
    },
  },

  data() {
    return {
      informationCircleOutline,
    }
  },
}
</script>

<style scoped>
.info-alert {
  background: rgba(0, 188, 212, 0.1);
  padding: 8px 12px 8px 12px;
  width: 100%;
  box-shadow: none;
  border: none;
  --inner-border-width: 0px !important;
  display : flex;
  align-items : center;
}
ion-item {
  --padding-start: 0rem;
  --padding-end: 0rem;
}

.info-alert ion-icon {
  margin-right: 18px;
}

.info-alert::part(native) {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
}

.info-alert ion-label p {
  color: #006c93;
  font-size: 14px;
  margin: 0;
  font-weight: 500;
}
</style>
