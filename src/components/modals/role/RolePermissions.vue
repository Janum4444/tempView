<template>
  <ion-page>
    <ion-card-title>{{ $t('selectPermissions') }}</ion-card-title>
    <ion-card-subtitle class="padding-top-8">
      {{ $t('selectedPermissionsAppliedAssignedUsersMsg') }}
    </ion-card-subtitle>
    <ion-card-content>
      <div class="search-bar">
        <ion-searchbar
          class="custom"
          v-model="search"
          @ionInput="handleInput($event)"
        ></ion-searchbar>
        <ion-item lines="full" v-if="!search">
          <ion-checkbox
            @ionChange="selectAll($event)"
            v-model="allChecked"
            label-placement="end"
            >{{ $t('allPermissions') }}</ion-checkbox
          >
        </ion-item>
        <ion-list v-for="permission in results" :key="permission.id">
          <ion-item lines="full">
            <ion-checkbox
              label-placement="end"
              v-model="permission.added"
              @ionChange="(e) => handleChange(e, permission.id)"
              >{{ permission.label }}</ion-checkbox
            >
          </ion-item>
        </ion-list>
      </div>
    </ion-card-content>
  </ion-page>
</template>

<script lang="ts">
import { IonCheckbox, IonSearchbar } from '@ionic/vue'
import { add } from 'ionicons/icons'
import { mapStores } from 'pinia'
import { useRolesStore } from '@/store/roles'

export default {
  components: {
    IonCheckbox,
    IonSearchbar,
  },
  data() {
    return {
      permissions: [
        { id: 1, added: false, label: 'Employee Write Permission' },
        { id: 2, added: false, label: 'Profile Write Permission' },
        { id: 3, added: false, label: 'Time Off Write Permission' },
        { id: 4, added: false, label: 'Taxes Write Permission' },
        { id: 5, added: false, label: 'Manager Read Permission' },
        { id: 6, added: false, label: 'Manager Profile Read Permission' },
        { id: 7, added: false, label: 'Manager Time Off Read Permission' },
        { id: 8, added: false, label: 'Employee Read Permission' },
      ],
      results: [],
      search: '',
    }
  },
  computed: {
    ...mapStores(useRolesStore),
    allChecked() {
      return this.results.every((permission) => permission.added)
    },
    isAnySelected() {
      return this.permissions.some((app) => app.added)
    },
  },
  watch: {
    isAnySelected(newVal) {
      this.$emit('appSelected', newVal)
    },
  },

  methods: {
    handleChange(event, id) {
      this.permissions = this.permissions.map((permission) =>
        permission.id === id ? { ...permission, added: event.detail.checked } : permission
      )
    },
    selectAll(event) {
      this.permissions = this.permissions.map((permission) => ({
        ...permission,
        added: event.detail.checked,
      }))
      this.results = this.permissions
    },
    handleInput(event) {
      const query = event.target.value.toLowerCase()
      if (query == '') {
        this.results = this.permissions
      } else {
        this.results = this.permissions.filter(
          (permission) => permission.label.toLowerCase().indexOf(query) > -1
        )
      }
    },
  },
  async mounted() {
    this.results = this.permissions
  },
}
</script>

<style scoped>
.search-bar {
  width: 100%;
  padding-top: 1rem;
}
.search-bar input {
  width: 100%;
}
ion-item::part(native) {
  padding-left: 0px;
  background: transparent;
  border-radius: 0px;
  border-top: none;
  border-left: none;
  border-right: none;
}
ion-item {
  margin-bottom: 0px;
}
ion-list {
  padding: 0px;
}
ion-checkbox:focus {
  border: none;
  box-shadow: none;
}
.custom {
  border: 1px solid #757575;

  padding: 0px;
  border-radius: 4px;
}
.padding-top-8 {
  padding-top: 8px;
}
ion-card-title {
  font-size: 1.2rem;
}
</style>
