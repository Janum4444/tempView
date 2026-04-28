<template>
  <div>
    <ion-button color="primary" @click="openModal" v-if="canCreateUser">
      <slot>{{ $t('createNewUser') }}</slot>
    </ion-button>
  </div>
</template>

<script lang="ts">
import { modalController, IonButton } from '@ionic/vue'
import UserSetupModal from '@/components/modals/user/UserSetupModal.vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useRolesStore } from '@/store/roles'
import { useAuthStore } from '@/store/auth'
import { mapStores } from 'pinia'
export default {
  name: 'CreateUserButton',
  components: { IonButton },
  props: {
    cssClass: {
      type: String,
      default: 'xxlarge',
    },
    backdropDismiss: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    ...mapStores(useAuthStore),
    canCreateUser(): boolean {
      const authStore = useAuthStore()
      return authStore.hasPermissionsForOrganization(
        ['identity.write', 'identity:user.write'],
        null
      )
    },
  },
  methods: {
    async openModal() {
      const modal = await modalController.create({
        component: UserSetupModal,
        cssClass: this.cssClass,
        backdropDismiss: this.backdropDismiss,
        componentProps: {
          mode: 'create',
          userApplications: [],
          startStep: 1, // ProfileStepperStep.START
        },
      })
      const userCreationStore = useUserCreationStore()
      userCreationStore.resetForm(true)
      await modal.present()
      modal.onDidDismiss().then(() => {
        // we need to clear out anything that was set in the userCreationStore

        userCreationStore.resetForm()
        const rolesStore = useRolesStore()
        // set all roles to not selected
        rolesStore.resetRoles()
      })
      // on page reload we also want to reset the form
      window.addEventListener('beforeunload', () => {
        const userCreationStore = useUserCreationStore()
        userCreationStore.resetForm()
        const rolesStore = useRolesStore()
        // set all roles to not selected
        rolesStore.resetRoles()
      })
    },
  },
  beforeUnmount() {
    window.removeEventListener('beforeunload', () => {
      const userCreationStore = useUserCreationStore()
      userCreationStore.resetForm()
      const rolesStore = useRolesStore()
      // set all roles to not selected
      rolesStore.resetRoles()
    })
  },
}
</script>
