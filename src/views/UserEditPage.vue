<template>
  <ion-page id="main-content">
    <ion-content :fullscreen="true">
      <div id="page-content">
        <div class="page-header">
          <h1>{{ $t('userList') }}</h1>
          <p>{{ $t('userListDescription') }}</p>
        </div>
        <div class="body-content"></div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useUserCreationStore } from '@/store/userCreation'

const userStore = useUserCreationStore()
</script>