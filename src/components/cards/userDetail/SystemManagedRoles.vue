<template>
  <ion-accordion-group v-if="enhancedRoles.length > 0">
    <ion-accordion>
      value="systemManagedRoles">
      <ion-item slot="header" color="light">
        <ion-icon :icon="lockClosedOutline" slot="start" />
        <ion-label
          >{{ $t('systemManagedRoles') }}
          <p class="small-text">
            {{ $t('systemManagedRolesDescription') }}
          </p>
        </ion-label>
      </ion-item>
      <div class="tableGrid headerRow" slot="content">
        <ion-row>
          <ion-col>{{ $t('roleName') }}</ion-col>
          <ion-col>{{ $t('application') }}</ion-col>
          <ion-col>{{ $t('permissions') }}</ion-col>
        </ion-row>
        <ion-row v-for="role in enhancedRoles" :key="role.id">
          <ion-col>{{ role.displayName }}</ion-col>
          <ion-col>{{
            role.applications ? role?.applications[0]?.displayName : 'N/A'
          }}</ion-col>
          <ion-col>
            <ul>
              <li v-for="perm in role.permissions" :key="perm.id">
                {{ perm.description }}
              </li>
            </ul>
          </ion-col>
        </ion-row>
      </div>
    </ion-accordion>
  </ion-accordion-group>
</template>

<script setup lang="ts">
import { IonAccordion, IonAccordionGroup, IonIcon } from '@ionic/vue'
import { lockClosedOutline } from 'ionicons/icons'
import { useUsersStore } from '@/store/users'
import { useRolesStore } from '@/store/roles'
import { useApplicationStore } from '@/store/applications'
import { ref, watch } from 'vue'
const usersStore = useUsersStore()
const applicationsStore = useApplicationStore()
const enhancedRoles = ref([])
interface Role {
  id: string
  name: string
}
const props = defineProps({
  visibleRoles: {
    type: Array<Role>,
    required: false,
    default: () => [],
  },
  loading: {
    type: Boolean,
    required: false,
    default: false,
  },
})
watch(
  () => props.loading,
  async (newVal) => {
    if (!newVal) {
      // reload roles when loading is false
      let userRoles
      const currentUserRoles = [...usersStore.currentUser.roles]
      // we only want roles that are NOT in visibleRoles
      console.log('visibleRoles', props.visibleRoles.length > 0)
      if (props.visibleRoles.length > 0) {
        userRoles = currentUserRoles.filter(
          (role) =>
            !props.visibleRoles.some((visibleRole) => visibleRole.name === role.name) &&
            !role.name.includes('Legacy Role')
        )
        console.log('userRoles', userRoles)
      } else {
        userRoles = currentUserRoles
      }
      enhancedRoles.value = await Promise.all(
        userRoles.map(async (role) => {
          const fullRole = await useRolesStore().fetchRoleById(role.id)
          return fullRole || role
        })
      )
    }
  }
)
</script>

<style scoped lang="scss">
ul {
  padding: 0;
  margin: 0;
}
ion-accordion-group {
  margin-bottom: 1.25rem;
}
</style>
