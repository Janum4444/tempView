<template>
  <div class="tenant-details-card">
    <h2 class="form-title">{{ t('selectApplications') }}</h2>

    <div class="search-container">
      <div class="search-item">
        <div class="search-input-wrapper">
          <ion-icon :icon="searchOutline" class="search-icon" />
          <input
            v-model="searchQuery"
            class="search-input-box"
            :placeholder="t('searchApplicationsPlaceholder')"
            type="text"
          />
        </div>
      </div>
    </div>

    <ion-grid>
      <ion-row class="app-grid-row">
        <ion-col
          v-for="app in filteredApplications"
          :key="app.id"
          class="app-grid-col"
          size="8"
          size-md="4"
          size-lg="4"
        >
          <div class="app-box">
            <ApplicationSelectionItem
              :label="app.displayName"
              :icon="app.icon"
              :checked="isSelected(app.id)"
              :id="app.id"
              @checkedChange="onChecked"
            />
          </div>
        </ion-col>
      </ion-row>
    </ion-grid>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineProps } from 'vue'
import { useI18n } from 'vue-i18n'
import { searchOutline } from 'ionicons/icons'
import { IonIcon, IonGrid, IonRow, IonCol } from '@ionic/vue'
import ApplicationSelectionItem from '@/components/shared/ApplicationSelectionItem.vue'
defineOptions({ name: 'TenantApplicationForm' })
const { t } = useI18n()

const props = defineProps<{
  applications: any[]
  onChecked: (id: number, checked: boolean) => void
}>()

const searchQuery = ref('')

const filteredApplications = computed(() =>
  props.applications.filter((app) =>
    app.displayName.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
)

const isSelected = (id: number): boolean => {
  return props.applications.some((app) => app.added && app.id == id)
}
</script>
<style>
.tenant-details-card {
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.05);
}

.app-box {
  padding: 0.5rem;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background-color: #fff;
  padding-left: 2.25rem;
  height: 2.25rem;
  max-width: 18.75rem;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  font-size: 1rem;
  color: #6b7280;
}

.search-input-box {
  border: none;
  outline: none;
  font-size: 0.875rem;
  flex: 1;
  height: 100%;
  background: transparent;
  color: #111827;
}

.search-input-box::placeholder {
  color: #9ca3af;
}
</style>
