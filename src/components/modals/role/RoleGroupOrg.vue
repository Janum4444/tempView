components: { CustomRoleSelect, },
<template>
  <ion-card-title>{{ $t('selectGroupsOrgs') }}</ion-card-title>
  <ion-card-subtitle class="padding-top-8 padding-botttom-1rem">{{
    $t('selectGroupsOrgsMsg')
  }}</ion-card-subtitle>
  <ion-card-content class="">
    <ion-col size="8" size-md="8">
      <ion-grid>
        <ion-row class="d-flex row-item">
          <ion-col size="8" size-md="3.75">
            <!-- <ion-searchbar class="custom" placeholder="Search/Select Groups" /> -->
            <CustomRoleSelect
              :items="groups"
              :name="'Groups'"
              @update="handleGroupsEmited"
            />
            <div class="selected-box">
              <div class="header">
                <span>{{ $t('groupName') }}</span>
                <ion-img src="src\assets\images\icon_select_all.png"></ion-img>
              </div>
              <div class="content">
                <ion-item
                  lines="full"
                  v-for="group in selectedGroupsAdded"
                  :key="group.id"
                >
                  <ion-checkbox
                    label-placement="end"
                    :checked="group.added"
                    @ionChange="removeItemGroup($event, group.id)"
                    >{{ group.label }}</ion-checkbox
                  >
                </ion-item>
                <span class="empty-msg" v-if="!selectedGroupsAdded.length">
                  {{ $t('youHaventSelected') }}<br />{{ $t('useSearchFind') }}
                  <b>{{ $t('groups') }}</b
                  >.
                </span>
              </div>
            </div>
          </ion-col>

          <ion-col size="8" size-md="3.75">
            <!-- <ion-searchbar class="custom" placeholder="Search/Select Organizations" /> -->
            <CustomRoleSelect
              :items="organizations"
              :name="'Organizations'"
              @update="handleOrganizationsEmited"
            />
            <div class="selected-box">
              <div class="header">
                <span>{{ $t('organizationName') }}</span>
                <ion-img src="src\assets\images\icon_select_all.png"></ion-img>
              </div>
              <div class="content">
                <ion-item
                  lines="full"
                  v-for="organization in selectedGOrganizationsAdded"
                  :key="organization.id"
                >
                  <ion-checkbox
                    label-placement="end"
                    checked
                    @ionChange="removeItemOrganization($event, organization.id)"
                    >{{ organization.label }}</ion-checkbox
                  >
                </ion-item>
                <span class="empty-msg" v-if="!selectedGOrganizationsAdded.length">
                  {{ $t('youHaventSelected') }}<br />{{ $t('useSearchFind') }}
                  <b>{{ $t('organizations') }}</b>
                </span>
              </div>
            </div>
          </ion-col>
        </ion-row>
      </ion-grid>
    </ion-col>
  </ion-card-content>
</template>

<script lang="ts">
import CustomRoleSelect from '@/components/modals/role/CustomRoleSelect.vue'
import {
  IonContent,
  IonSearchbar,
  IonItem,
  IonCheckbox,
  IonList,
  IonToolbar,
  IonButtons,
  IonButton,
} from '@ionic/vue'
export default {
  components: {
    IonContent,
    IonSearchbar,
    IonItem,
    IonCheckbox,
    IonList,
    IonToolbar,
    IonButtons,
    IonButton,
    CustomRoleSelect,
  },
  data() {
    return {
      groups: [
        { id: 1, added: false, label: 'Employee Write Permission' },
        { id: 2, added: false, label: 'Profile Write Permission' },
        { id: 3, added: false, label: 'Time Off Write Permission' },
        { id: 4, added: false, label: 'Taxes Write Permission' },
      ],
      organizations: [
        { id: 1, added: false, label: 'Employee Write Permission' },
        { id: 2, added: false, label: 'Profile Write Permission' },
        { id: 3, added: false, label: 'Time Off Write Permission' },
        { id: 4, added: false, label: 'Taxes Write Permission' },
      ],
    }
  },
  computed: {
    selectedGroupsAdded() {
      return this.groups.filter((group) => {
        return group.added
      })
    },
    selectedGOrganizationsAdded() {
      return this.organizations.filter((organization) => {
        return organization.added
      })
    },
    anySelectionMade() {
      return this.selectedGroupsAdded.length && this.selectedGOrganizationsAdded.length
    },
  },
  watch: {
    anySelectionMade(newVal) {
      this.$emit('selection-status', newVal)
    },
  },

  methods: {
    handleUpdatedPermissions(updatedList) {
      this.myPermissions = updatedList
    },
    handleGroupsEmited(updatedList) {
      this.groups = updatedList
    },
    handleOrganizationsEmited(updatedList) {
      this.organizations = updatedList
    },
    removeItemGroup(event, id) {
      this.groups = this.groups.map((data) => {
        return {
          ...data,
          added: data.id === id ? false : data.added,
        }
      })
    },
    removeItemOrganization(event, id) {
      this.organizations = this.organizations.map((data) => {
        return {
          ...data,
          added: data.id === id ? false : data.added,
        }
      })
    },
  },
}
</script>

<style scoped lang="scss">
ion-col {
  gap: 20px;
  display: flex;
  flex-direction: column;
  ion-searchbar {
    padding-top: 20px;
    padding-inline: 0px;
  }
}
ion-grid {
  margin-inline: 0px;
  padding-inline: 0px;
}
.row-item {
  justify-content: space-between;
  gap: 20px;
}
.padding-top-8 {
  padding-top: 8px;
}
.list-card {
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  text-align: center;
}
.selected-box {
  min-height: 350px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 10px;
    height: 40px;
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
    background: #f5f5f5;
    border-bottom: 1px solid #e0e0e0;
    font-weight: 500;
    font-size: 16px;
    color: black;
  }
  .content {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    padding: 0.75rem;
    ion-item {
      opacity: 1;
      &::part(native) {
        padding-left: 0px;
        background: transparent;
        border-radius: 0px;
        border-top: none;
        border-left: none;
        border-right: none;
      }
    }
    ion-checkbox:focus {
      border: none;
      box-shadow: none;
    }
    .empty-msg {
      margin: auto;
      font-weight: 400;
      font-size: 16px;
      text-align: center;
    }
  }
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.custom {
  border: 1px solid #e0e0e0;
  padding: 0px;
  border-radius: 4px;
}
ion-select::part(icon) {
  display: none;
}
ion-card-title {
  font-size: 1.2rem;
}
.padding-botttom-1rem {
  padding-bottom: 1rem;
}
</style>
