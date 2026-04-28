<template>
  <ion-grid>
    <ion-row>
      <ion-col size="8" size-lg="2.5">
        <PasswordSection
          @sectionComplete="handlePasswordSectionComplete"
          @passwordMethodChange="(value) => passwordMethodChange(value)"
        />
      </ion-col>
      <ion-col size="8" size-lg="5.5">
        <UserProfile
          @sectionComplete="handleProfileSectionComplete"
          :passwordMethod="passwordMethod"
        />
      </ion-col>
    </ion-row>
  </ion-grid>
</template>

<script lang="ts" setup>
import { IonGrid, IonRow, IonCol } from '@ionic/vue'
import PasswordSection from '@/components/cards/BasicProfile/PasswordSection.vue'
import UserProfile from '@/components/cards/BasicProfile/UserProfile.vue'
import { ref } from 'vue'

const emit = defineEmits(['sectionComplete'])

const passwordMethod = ref('')

const passwordMethodChange = (value) => {
  passwordMethod.value = value
}

const handlePasswordSectionComplete = (value) => {
  emit('sectionComplete', { section: 'password', status: value })
}

const handleProfileSectionComplete = (value) => {
  emit('sectionComplete', { section: 'profile', status: value })
}
</script>

<style scoped lang="scss">
ion-grid {
  --ion-grid-gap: 1rem;
}
ion-modal.xxlarge ion-content ion-col {
  padding: 0 !important;
}
ion-modal.xxlarge ion-content ion-col:first-child {
  padding-right: 2rem !important;
}
</style>
