<template>
  <ion-card-title>{{ $t('application') }}</ion-card-title>
  <ion-card-content class="application-content">
    <!-- Search Input -->
    <div class="search-container">
      <div class="search-input-wrapper">
        <ion-icon :icon="searchOutline" class="search-icon" />
        <input
          v-model="searchQuery"
          class="search-input-box"
          :placeholder="$t('searchByApplication')"
          type="text"
        />
      </div>
    </div>

    <!-- Application List -->
    <div class="application-list">
      <div
        v-for="app in filteredApplications"
        :key="app.id"
        class="application-item"
        @click="onChecked(app.id)"
      >
        <div class="radio-container">
          <div class="custom-radio" :class="{ selected: isSelected(app.id) }">
            <div class="radio-inner" v-if="isSelected(app.id)"></div>
          </div>
          <label class="radio-label">
            {{ app.displayName }}
          </label>
        </div>
      </div>
    </div>
  </ion-card-content>
</template>
<script>
import { closeOutline, informationCircleOutline, searchOutline } from 'ionicons/icons'
import { modalController, IonIcon } from '@ionic/vue'
import { mapStores } from 'pinia'
import { useApplicationStore } from '@/store/applications'
import { useAuthStore } from '@/store/auth'
export default {
  components: {
    IonIcon,
  },
  data() {
    return {
      closeOutline,
      informationCircleOutline,
      searchOutline,
      selectedApplication: null,
      searchQuery: '',
    }
  },
  async mounted() {
    // Fetch applications if not already loaded
    if (!this.applicationStore.applications.length) {
      await this.applicationStore.fetchApplications(this.authStore.getUserContextRoles)
    }
  },
  computed: {
    ...mapStores(useApplicationStore, useAuthStore),
    modernApplications() {
      // Get only MODERN applications from the store
      return this.applicationStore.getModernApplications.map((app) => ({
        ...app,
        added: app.id === this.selectedApplication,
      }))
    },
    filteredApplications() {
      // Filter applications based on search query
      if (!this.searchQuery) {
        return this.modernApplications
      }
      return this.modernApplications.filter((app) =>
        app.displayName.toLowerCase().includes(this.searchQuery.toLowerCase())
      )
    },
    isAnySelected() {
      return this.selectedApplication !== null
    },
    selectedApplicationData() {
      return this.modernApplications.find((app) => app.id === this.selectedApplication)
    },
  },
  watch: {
    isAnySelected(newVal) {
      this.$emit('appSelected', newVal)
    },
    selectedApplicationData(newVal) {
      // Emit the actual selected application data
      this.$emit('applicationSelected', newVal)
    },
  },
  methods: {
    async cancel() {
      modalController.dismiss({ role: 'cancel' })
    },
    isSelected(id) {
      return this.selectedApplication === id
    },
    onChecked(id) {
      // Only allow single selection (radio button behavior)
      this.selectedApplication = this.selectedApplication === id ? null : id
    },
  },
}
</script>
<style lang="scss" scoped>
ion-card-title {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
}

.search-container {
  margin-bottom: 2rem;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  border: 1px solid #757575;
  border-radius: 0.375rem;
  padding: 0px 10px;
}

.search-icon {
  color: #757575;
  margin: 0.3rem;
  font-size: 1rem;
}

.search-input-box {
  border: none;
  outline: none;
  font-size: 0.875rem;
}

.search-input-box::placeholder {
  margin: 0;
  color: #757575;
}

.application-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.application-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  border-bottom: none;
}

.radio-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.custom-radio {
  width: 1.125rem;
  height: 1.125rem;
  border: 1.5px solid #adafb2;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.custom-radio.selected {
  border-color: #006c93;
  background-color: #006c93;
}

.radio-inner {
  width: 0.375rem;
  height: 0.375rem;
  background-color: white;
  border-radius: 50%;
}

.radio-label {
  font-size: 0.875rem;
  color: #000;
  cursor: pointer;
  margin: 0;
  font-weight: 400;
  line-height: 1.25rem;
}

.selected-indicator {
  display: flex;
  align-items: center;
}
</style>
