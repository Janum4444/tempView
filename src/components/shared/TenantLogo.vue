<template>
  <div class="logo-container">
    <div>
      <span> {{ $t('uploadLogo') }}</span>
      <ion-icon :icon="cloudUploadOutline"> </ion-icon>
    </div>
    <span> {{ $t('uploadFormatNote') }}</span>
  </div>
</template>
<script>
import { closeOutline, cloudUploadOutline } from 'ionicons/icons'

export default {
  data() {
    return {
      cloudUploadOutline,
    }
  },
}
</script>
<style lang="scss" scoped>
.logo-container {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed var(--ion-color-primary);
  padding: 2rem;
  margin-top: 1rem;
  flex-direction: column;
  gap: 0.375rem;
  border-radius: 0.25rem;
  div:first-child {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 1rem;
    font-weight: 600;
    color: var(--ion-color-primary);
    cursor: default;
    ion-icon {
      --ionicon-stroke-width: 3rem;
      font-size: 1.25rem;
    }
  }
  span:last-child {
    cursor: default;
    text-align: center;
  }
}
</style>
