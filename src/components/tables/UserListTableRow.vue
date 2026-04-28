<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="user.id"
    @click="navigateToUser(user.id)"
    :id="`hover-trigger-${user.id}`"
  >
    <ion-col
      v-for="column in columns"
      :key="column.id"
      size="8"
      :size-md="column.size.toString()"
      :data-title="column.displayName"
      :class="['column-' + column.field]"
    >
      <span v-if="column.field === 'avatar'" class="user-avatar">
        <ion-avatar>
          <img
            v-if="user[column.field]"
            :src="user[column.field]"
            alt="User Avatar"
            class="user-avatar"
          />
          <div v-else>{{ user.firstName.charAt(0) }}{{ user.lastName.charAt(0) }}</div>
        </ion-avatar>
      </span>
      <span v-else-if="column.field === 'active'" class="status">
        <ion-icon
          :class="column.field === 'active' ? 'active' : 'inactive'"
          :icon="ellipse"
          :color="user[column.field] ? '' : 'danger'"
        ></ion-icon>
        {{ user[column.field] ? 'Active' : 'Inactive' }}
      </span>
      <span v-else class="col-value">
        {{ user[column.field] }}
      </span>
    </ion-col>
    <ion-col size="8" size-md=".5" data-title="Actions" class="actions-column">
      <ion-icon
        :icon="chevronForwardOutline"
        @click.stop="navigateToUser(user.id)"
        role="button"
        color="primary"
      ></ion-icon>
    </ion-col>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonButton, IonIcon, IonAvatar } from '@ionic/vue'
import { chevronForwardOutline, ellipse } from 'ionicons/icons'
import { defineProps, PropType, computed } from 'vue'
import { TableColumn } from '@/common/types'
import { useUsersStore } from '@/store/users'
import { useAppStore } from '@/store/app'
import router from '@/router'
const props = defineProps({
  user: {
    type: Object as PropType<any>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
})
const navigateToUser = async (userId: string) => {
  const appStore = useAppStore()
  const usersStore = useUsersStore()
  appStore.setLoading(true)
  try {
    await usersStore.fetchUserById(userId)
    router.push({ name: 'UserDetailPage', params: { id: userId } })
  } catch (err: any) {
    // Show error toast if user fails to load
    appStore.addError(err)
  } finally {
    appStore.setLoading(false)
  }
}
const avatarFontColors = {
  ae: '#755017',
  fj: '#610004',
  ko: '#006C93',
  pt: '#213265',
  uz: '#00516C',
}
const avatarBackgroundColors = {
  ae: '#F9D6A5',
  fj: '#FFC0C2',
  ko: '#85F1FF',
  pt: '#A8BCF9',
  uz: '#8DE1FF',
}
const fontColor = computed(() => {
  // if firstName?.charAt(0) is between a and e
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'a' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'e'
  ) {
    return avatarFontColors.ae
  }
  // if firstName?.charAt(0) is between f and j
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'f' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'j'
  ) {
    return avatarFontColors.fj
  }
  // if firstName?.charAt(0) is between k and o
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'k' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'o'
  ) {
    return avatarFontColors.ko
  }
  // if firstName?.charAt(0) is between p and t
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'p' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 't'
  ) {
    return avatarFontColors.pt
  }
  // if firstName?.charAt(0) is between u and z
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'u' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'z'
  ) {
    return avatarFontColors.uz
  }
})
const backgroundColor = computed(() => {
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'a' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'e'
  ) {
    return avatarBackgroundColors.ae
  }
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'f' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'j'
  ) {
    return avatarBackgroundColors.fj
  }
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'k' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'o'
  ) {
    return avatarBackgroundColors.ko
  }
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'p' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 't'
  ) {
    return avatarBackgroundColors.pt
  }
  if (
    props.user.firstName?.charAt(0).toLowerCase() >= 'u' &&
    props.user.firstName?.charAt(0).toLowerCase() <= 'z'
  ) {
    return avatarBackgroundColors.uz
  }
})
</script>
<style scoped>
ion-col {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  position: relative;
}
ion-avatar {
  height: auto;
  width: auto;
}
ion-avatar img,
ion-avatar ion-icon {
  width: 36px;
  height: 36px;
}
.user-avatar {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 36px;
  width: 36px;
  background-color: #ccc; /* Or a color based on the user */
  color: v-bind(fontColor);
  background-color: v-bind(backgroundColor);
  font-size: 18px;
  border-radius: 50%;
}
.status {
  display: flex;
  align-items: center;
  flex-direction: row;
  gap: 0.5rem;
}
ion-icon.active {
  color: #7fbc42;
  font-size: 1.25rem;
}
ion-icon.inactive {
  color: #e92a32;
  font-size: 1.25rem;
}

/* Mobile responsive styling */
@media (max-width: 768px) {
  .table-body-row {
    display: flex;
    flex-direction: column;
    padding: 0.75rem 0;
    border-bottom: 1px solid var(--ion-color-light-shade);
    margin-bottom: 0.5rem;
    border-radius: 8px;
  }

  ion-col {
    display: flex;
    width: 100%;
    text-align: right;
    justify-content: space-between;
    align-items: center;
    white-space: normal;
    border-bottom: 1px solid var(--ion-color-light-shade);
  }

  ion-col:before {
    content: attr(data-title);
    font-weight: 600;
    margin-right: 1rem;
    text-align: left;
    color: var(--ion-color-medium);
  }

  .col-value {
    display: inline-block;
    text-align: right;
  }

  /* Exception for avatar column */
  .column-avatar {
    justify-content: flex-end;
  }
  .column-avatar:before {
    content: none;
  }

  /* Styling for status column */
  .column-active {
    justify-content: space-between;
  }

  .column-active .status {
    justify-content: flex-end;
  }

  /* Actions column needs special treatment */
  .actions-column {
    border-bottom: none;
    justify-content: center;
  }
  .actions-column:before {
    content: none;
  }

  /* Add some spacing between rows when in mobile view */
  ion-row + ion-row {
    margin-top: 1rem;
  }

  /* Additional general styling */
  .table-body-row {
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .table-body-row:hover {
    background-color: rgba(var(--ion-color-primary-rgb), 0.05);
  }

  /* Ensure specific column styling */
  .column-avatar {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .column-active .status {
    margin-left: auto;
  }

  /* Improve spacing on mobile */
  ion-col:last-of-type {
    margin-bottom: 0;
  }

  /* Make the row more visually appealing with some shadow */
  .table-body-row {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  /* Add hover effect */
  .table-body-row:active {
    background-color: rgba(var(--ion-color-primary-rgb), 0.1);
  }
  ion-grid.tableGrid ion-row ion-col {
    padding: 0.5rem 1rem !important;
  }
}
ion-row {
  cursor: pointer;
}
</style>
