<template>
  <ion-row
    class="ion-align-items-center table-body-row"
    :key="role.id"
    :id="`hover-trigger-${role.id}`"
  >
    <template v-for="column in columns" :key="column.id">
      <ion-col v-if="column.field === 'toggle'" :size="column.size.toString()">
        <div class="table-cell toggle-cell">
          <div class="toggle-container" v-if="!role.isPermanentUserRole">
            <button
              :class="['toggle-btn', !role.selected ? 'active' : 'inactive']"
              class="no"
              @click="toggleRole(role, false)"
            >
              NO
            </button>
            <button
              :class="['toggle-btn', role.selected ? 'active' : 'inactive']"
              class="yes"
              @click="toggleRole(role, true)"
            >
              YES
            </button>
          </div>
          <div v-else>
            <ion-chip>Permanent role</ion-chip>
          </div>
        </div>
      </ion-col>
      <ion-col v-else :size="column.size.toString()">
        <span
          v-if="column.field !== 'toggle'"
          @mouseover="hovering = true"
          @mouseleave="hovering = false"
          class="hover-target"
        >
          {{ column.field === 'organizations' ? organizationNames : role[column.field] }}
        </span>
      </ion-col>
    </template>
  </ion-row>
</template>

<script lang="ts" setup>
import { IonRow, IonCol, IonChip } from '@ionic/vue'
import { defineProps, PropType, ref, computed } from 'vue'
import { TableColumn } from '@/common/types'
import { useRolesStore } from '@/store/roles'
import { useUserCreationStore } from '@/store/userCreation'

const rolesStore = useRolesStore()
const userCreationStore = useUserCreationStore()
const props = defineProps({
  role: {
    type: Object as PropType<any>,
    required: true,
  },
  columns: {
    type: Array as PropType<TableColumn[]>,
    required: true,
  },
  applicationId: {
    type: String,
    required: true,
  },
})
const emits = defineEmits(['roleChange'])
const hovering = ref(false)
const localRoles = ref([])
function toggleRole(role, value) {
  // Update the role's selected state
  role.selected = value

  // Update the roles store
  rolesStore.roleChange(role, value)

  // If deselecting (value is false), remove from inProgress
  if (!value) {
    // For legacy roles, check if it exists in inProgress and remove it
    userCreationStore.removeAssignment('roles', props.applicationId, role.id)
  } else {
    // If selecting, add to inProgress
    userCreationStore.addAssignment('roles', props.applicationId, role)
  }

  emits('roleChange', {
    role: role,
    selected: value,
  })
}
const organizationNames = computed(() => {
  return props.role?.organization?.name || ''
})
</script>
<style scoped>
ion-grid.tableGrid ion-row {
  padding: 0.5rem 0.75rem;
}
.toggle-container {
  display: flex;
  border-radius: 1.25rem;
  overflow: hidden;
  border: 0.0625rem solid #ccc;
  width: fit-content;
}

.toggle-btn {
  font-size: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 0.375rem 0.75rem;
  border: none;
  cursor: pointer;
  outline: none;
}
.toggle-btn.yes {
  padding: 0.375rem 0.5rem;
}
.toggle-btn.yes.active {
  background-color: #59a40f;
  color: white;
}

.toggle-btn.no.active {
  background-color: #a50b11;
  color: white;
}

.toggle-btn.inactive {
  background-color: white;
  color: #757575;
}
ion-grid.tableGrid ion-row ion-col:last-child {
  text-align: left;
  overflow: ellipsis;
  white-space: nowrap;
  text-overflow: ellipsis;
}
ion-col span {
  display: block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
