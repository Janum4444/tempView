<template>
  <div class="users-table-container">
    <ion-row class="table-header">
      <ion-col class="col-name"
        ><strong>{{ $t('name') }}</strong></ion-col
      >
      <ion-col class="col-username"
        ><strong>{{ $t('username') }}</strong></ion-col
      >
      <ion-col class="col-email"
        ><strong>{{ $t('email') }}</strong></ion-col
      >
      <ion-col class="col-phone"
        ><strong>{{ $t('phoneNumber') }}</strong></ion-col
      >
      <ion-col class="col-icon ion-text-center">
        <ion-icon :icon="gridOutline" />
      </ion-col>
    </ion-row>

    <div v-if="users.length === 0" class="empty-state">
      <p>{{ $t('emptySelectedUsersTitle') }}</p>
      <p>{{ $t('emptySelectedUsersDescription') }}</p>
    </div>

    <div v-else class="users-list">
      <ion-row
        v-for="user in users"
        :key="user.id"
        class="user-row"
        :class="{ selected: selectedUsers.includes(user.id) }"
        @click="toggleUserSelection(user.id)"
      >
        <ion-col class="col-name">
          <input
            type="checkbox"
            :checked="selectedUsers.includes(user.id)"
            @change="toggleUser(user)"
            class="checkbox"
            @mousedown.stop
          />
          <div class="user-name">{{ user.firstName }} {{ user.lastName }}</div>
        </ion-col>
        <ion-col class="col-username">
          {{ user.username }}
        </ion-col>
        <ion-col class="col-email">
          {{ user.email }}
        </ion-col>
        <ion-col class="col-phone">
          {{ user.mobileNumber }}
        </ion-col>
        <ion-col class="col-icon ion-text-center"> </ion-col>
      </ion-row>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

import { IonRow, IonCol, IonIcon } from '@ionic/vue'
import { gridOutline } from 'ionicons/icons'

// Props
const props = defineProps({
  users: {
    type: Array,
    required: true,
    default: () => [],
  },
  selectedUsers: {
    type: Array,
    required: true,
    default: () => [],
  },
})

// Emits
const emit = defineEmits(['toggle-user-selection'])

// Methods
const toggleUserSelection = (userId) => {
  emit('toggle-user-selection', userId)
}
</script>

<style scoped>
.users-table-container {
  border: 0.0625rem solid #e0e0e0;
  border-radius: 0.5rem;
  background: white;
  margin-top: 2%;
  overflow-x: auto;
  width: 100%;
  max-width: 100%;
}

.table-header,
.user-row {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  width: 100%;
  padding: 0 0.5rem;
  min-height: 3rem;
}

.table-header {
  background-color: #f8f9fa;
  border-bottom: 0.0625rem solid #e0e0e0;
}

.table-header ion-col,
.user-row ion-col {
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
  font-size: 0.9rem;
  color: #333;
}

.table-header strong {
  font-weight: 600;
  font-size: 0.9rem;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 3.75rem 1.25rem;
  color: #666;
  font-size: 0.95rem;
}

.empty-state p {
  margin: 0.5rem 0;
}

.users-list {
  max-height: 25rem;
  overflow-y: auto;
}

.user-row {
  border-bottom: 0.0625rem solid #f0f0f0;
  padding: 0.75rem 0;
  cursor: pointer;
  transition: background-color 0.2s ease;
  min-height: 3.75rem;
}

.user-row:hover {
  background-color: #f5f5f5;
}

.user-row.selected {
  background-color: #e3f2fd;
}

.user-row:last-child {
  border-bottom: none;
}

.user-name {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 2rem;
  height: 2rem;
  min-width: 2rem;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.col-name,
.col-username,
.col-email,
.col-phone,
.col-checkbox {
  flex: 1 1 20%;
  min-width: 7.5rem;
  padding: 0.5rem 0.75rem !important;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.col-email {
  margin-right: 4rem;
}

.col-icon {
  flex: 0 0 2.5rem;
}

.checkbox {
  width: 1.125rem;
  height: 1.125rem;
  margin-right: 0.75rem;
  margin-top: 0.0625rem;
  accent-color: #006c93;
  cursor: pointer;
}
</style>
