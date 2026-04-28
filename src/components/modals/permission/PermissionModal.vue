components: { CustomSelect, },
<template>
  <BaseModal :title="$t('createPermissions')" @close="closeModal">
    <template #content>
      <div class="modal-content">
        <div class="content-wrapper">

          <div
            v-for="(permission, index) in permissions"
            :key="permissions.length"
            class="d-flex flex-column item-background"
          >
            <div class="top-row">
              <div class="permission-selects">
                <CustomPermissionSelect
                  class="custom-permission-select"
                  v-if="permission.customSelect?.[0]"
                  :showCheckbox="false"
                  :defaultSelected="
                    name0.find((item) => item.label === permission.name[0]) || null
                  "
                  :items="name0"
                  :deselectItem="false"
                  @update="(value) => handleValue(value.label, index, 0, name0)"
                  @addNewItem="(value) => addNewItem(value, index, 0, name0)"
                />
                <input
                  class="input-top"
                  v-only-letters
                  name="param0"
                  type="text"
                  v-else
                  :ref="'param0Input' + index"
                  v-model="permission.name[0]"
                  @input="handleValue($event, index, 0, name0)"
                />

                <span class="padding-5">:</span>
                <CustomPermissionSelect
                  class="custom-permission-select"
                  v-if="permission.customSelect?.[1]"
                  :showCheckbox="false"
                  :defaultSelected="
                    name1.find((item) => item.label === permission.name[1]) || null
                  "
                  :items="name1"
                  :deselectItem="true"
                  :readonly="permission.name.length === 0"
                  @update="(value) => handleValue(value.label, index, 1, name1)"
                  @addNewItem="(value) => addNewItem(value, index, 1, name1)"
                />
                <input
                  class="input-top"
                  v-only-letters
                  name="param1"
                  type="text"
                  v-else
                  :ref="'param1Input' + index"
                  :disabled="permission.name.length === 0"
                  v-model="permission.name[1]"
                  @input="handleValue($event, index, 1, name1)"
                />

                <span class="padding-5">:</span>
                <CustomPermissionSelect
                  class="custom-permission-select"
                  v-if="permission.customSelect?.[2]"
                  :items="name2"
                  :defaultSelected="
                    name2.find((item) => item.label === permission.name[2]) || null
                  "
                  :deselectItem="true"
                  :readonly="permission.name.length < 2"
                  @update="(value) => handleValue(value.label, index, 2, name2)"
                  @addNewItem="(value) => addNewItem(value, index, 2, name2)"
                />
                <input
                  class="input-top"
                  name="param2"
                  type="text"
                  v-only-letters
                  v-else
                  :ref="'param2Input' + index"
                  :disabled="permission.name.length < 2"
                  v-model="permission.name[2]"
                  @input="handleValue($event, index, 2, name2)"
                />

                <span class="padding-5">:</span>
                <CustomPermissionSelect
                  class="custom-permission-select"
                  v-if="permission.customSelect?.[3]"
                  :items="name3"
                  :defaultSelected="
                    name3.find((item) => item.label === permission.name[3]) || null
                  "
                  :readonly="permission.name.length < 3"
                  :deselectItem="true"
                  @update="(value) => handleValue(value.label, index, 3, name3)"
                  @addNewItem="(value) => addNewItem(value, index, 3, name3)"
                />
                <input
                  type="text"
                  name="param3"
                  v-only-letters
                  v-else
                  :ref="'param3Input' + index"
                  :disabled="permission.name.length < 3"
                  v-model="permission.name[3]"
                  class="input-top"
                  @input="handleValue($event, index, 3, name3)"
                />
              </div>
              <div class="trailing-section">
                <div class="d-flex">
                  <div
                    class="ion-no-margin read-button"
                    :class="permission.readOnly ? 'active' : ''"
                    @click="permission.readOnly = true"
                  >
                    {{ $t('read') }}
                  </div>
                  <div
                    class="ion-no-margin write-button"
                    :class="!permission.readOnly ? 'active' : ''"
                    @click="permission.readOnly = false"
                  >
                    {{ $t('write') }}
                  </div>
                </div>
                <div
                  class="icon-add"
                  :class="
                    !permission.name.length || permission.description == ''
                      ? 'disabled'
                      : ''
                  "
                  v-tooltip="
                    !permission.name.length || permission.description == ''
                      ? $t('selectAddAtleastOneCLM')
                      : null
                  "
                >
                  <ion-icon
                    :icon="
                      index + 1 !== permissions.length
                        ? removeCircleOutline
                        : addCircleOutline
                    "
                    @click="
                      () =>
                        permission.name.length && permission.description !== ''
                          ? addPermission(index)
                          : {}
                    "
                  ></ion-icon>
                </div>
              </div>
            </div>
            <div class="d-flex ion-align-items-center description-input">
              <span class="ion-padding-end fs-16">{{ $t('description') }}:</span>
              <input
                class="input-desc"
                v-only-letters
                v-model="permission.description"
                type="text"
              />
            </div>
            <p v-if="checkDuplicate(permission, index)" class="error">
              {{ $t('thisPermissionAlreadyExist') }}
            </p>
          </div>
        </div>
      </div>
    </template>
    <template #footer>
      <div class="footer-buttons">
        <TextButton :text="$t('cancel')" @click="closeModal" />
        <div
          slot="end"
          v-tooltip="!hasValidNamesDesc ? $t('selectAddAtleastOneCLM') : null"
        >
          <ion-button
            :disabled="!hasValidNamesDesc || hasAnyduplicate"
            @click="createPermission"
            data-testid="create-permission-btn"
            >{{ $t('createPermissions') }}</ion-button
          >
        </div>
      </div>
    </template>
  </BaseModal>
</template>
<script lang="ts">
import { closeOutline, addCircleOutline, removeCircleOutline } from 'ionicons/icons'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { modalController, toastController } from '@ionic/vue'
import { mapStores } from 'pinia'
import { useApplicationStore } from '@/store/applications'
import { useAppStore } from '@/store/app'
import CustomPermissionSelect from './CustomPermissionSelect.vue'
import DOMPurify from 'dompurify'
import BaseModal from '../BaseModal.vue'
import TextButton from '@/components/buttons/user/TextButton.vue'

export default {
  components: { CustomSelect, CustomPermissionSelect, BaseModal, TextButton },
  name: 'PermissionModal',
  props: ['applicationId'],
  data() {
    return {
      closeOutline,
      addCircleOutline,
      removeCircleOutline,
      readOnly: false,
      params: [false, false, false, false],
      allPermissions: [],
      name0: [],
      name1: [],
      name2: [],
      name3: [],

      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          isDuplicate: false,
          customSelect: [],
        },
      ],
      currentPermissionIndex: 0,
    }
  },
  computed: {
    ...mapStores(useApplicationStore),
    ...mapStores(useAppStore),
    hasValidNamesDesc() {
      return this.permissions.some(
        (perm) => Array.isArray(perm.name) && perm.name.length > 0 && perm.description
      )
    },
    hasAnyduplicate() {
      return this.permissions.some((permission) => {
        return permission.isDuplicate
      })
    },
  },
  methods: {
    checkDuplicate(permissionObject, index) {
      const foundDuplicate = this.allPermissions.some((permission) => {
        return this.combineName(permissionObject) === permission.name
      })

      this.permissions[index].isDuplicate = foundDuplicate
      return foundDuplicate
    },
    async closeModal() {
      await modalController.dismiss()
    },
    combineName(permission) {
      let fullName = ''
      const permissionName = permission.name
      if (permissionName[0]) {
        fullName += permissionName[0]
      }
      if (permissionName[1]) {
        fullName += ':' + permissionName[1]
      }
      if (permissionName[2]) {
        fullName += ':' + permissionName[2]
      }
      if (permissionName[3]) {
        fullName += ':' + permissionName[3]
      }
      if (!permission.readOnly) {
        fullName += '.write'
      }
      return fullName
    },
    addNewItem(value, index, valueIndex, data) {
      this.permissions[index].customSelect[valueIndex] = false
      this.permissions[index].name[valueIndex] = value
      if (!value) {
        this.permissions[index].name.splice(valueIndex)
      }
      this.$nextTick(() => {
        switch (valueIndex) {
          case 0:
            this.$refs['param0Input' + index]?.[0]?.focus?.()
            break
          case 1:
            this.$refs['param1Input' + index]?.[0]?.focus()
            break
          case 2:
            this.$refs['param2Input' + index]?.[0]?.focus()
            break
          case 3:
            this.$refs['param3Input' + index]?.[0]?.focus()
            break

          default:
            break
        }
      })
    },
    handleValue(event, index, valueIndex, data) {
      const value = event?.target?.value ?? event
      const name = this.permissions[index].name
      if (value) {
        name[valueIndex] = value
      } else {
        name.splice(valueIndex)
      }
    },
    addPermission(index) {
      if (index !== this.currentPermissionIndex) {
        this.permissions.splice(index, 1)
        this.currentPermissionIndex--
      } else {
        this.permissions.push({
          name: [],
          description: '',
          customSelect: [
            this.name0.length !== 0,
            this.name1.length !== 0,
            this.name2.length !== 0,
            this.name3.length !== 0,
          ],
          readOnly: false,
          isDuplicate: false,
        })
        this.currentPermissionIndex++
      }
    },
    extractPermissions() {
      if (this.allPermissions.length === 0) {
        const appNameId =
          this.applicationStore.getApplicationNameById(this.applicationId) || ''
        const appName = appNameId.replace(/\s+/g, '').toLowerCase()
        if (appName && !this.name0.some((item) => item.label === appName)) {
          this.name0.push({ label: appName, id: 'appName' })
        }
      } else {
        this.allPermissions.forEach((permission, index) => {
          if (!permission) return
          const parts = permission.name.split(':')

          const part0 = parts[0]?.split('.')?.[0]
          const part1 = parts[1]?.split('.')?.[0]
          const part2 = parts[2]?.split('.')?.[0]
          const part3 = parts[3]?.split('.')?.[0]

          if (part0 && !this.name0.some((item) => item.label === part0)) {
            this.name0.push({ label: part0, id: permission.id })
          }
          if (part1 && !this.name1.some((item) => item.label === part1)) {
            this.name1.push({ label: part1, id: permission.id })
          }
          if (part2 && !this.name2.some((item) => item.label === part2)) {
            this.name2.push({ label: part2, id: permission.id })
          }
          if (part3 && !this.name3.some((item) => item.label === part3)) {
            this.name3.push({ label: part3, id: permission.id })
          }
        })
      }
      this.permissions[0].customSelect = [
        this.name0.length !== 0,
        this.name1.length !== 0,
        this.name2.length !== 0,
        this.name3.length !== 0,
      ]
    },
    async createPermission() {
      let error = null
      for (const permission of this.permissions) {
        if (permission.name.length && permission.description) {
          const fullName = this.combineName(permission)
          const input = {
            applicationId: this.applicationId,
            description: DOMPurify.sanitize(permission.description),
            name: DOMPurify.sanitize(fullName),
          }
          const response = await this.applicationStore.createPermission(input)

          if (!response) {
            error = true
          } else {
            error = false
          }
        }
      }
      if (error || error == null) {
        this.showErrorToast()
      } else {
        this.showSuccessToast()
        this.closeModal()
      }
    },
    async showSuccessToast() {
      const toast = await toastController.create({
        message: this.$t('yourRequestHasBeenProcessed'),
        duration: 3000,
      })
      await toast.present()
    },
    async showErrorToast() {
      const toast = await toastController.create({
        message: this.$t('thereWasAnError'),
        duration: 3000,
      })
      await toast.present()
    },
  },
  async mounted() {
    this.appStore.setLoading(true)
    const permissions = await this.applicationStore.fetchPermissionsForApplication(
      this.applicationId
    )

    this.allPermissions = permissions
    this.extractPermissions()
    this.appStore.setLoading(false)
  },
}
</script>
<style lang="scss" scoped>
input {
  height: 45px;
  font-size: 1rem;
  border-radius: 0.25rem;
}

.item-background {
  gap: 1rem;
  background-color: #f9f9f9;
  padding: 1rem;
  border: 1px solid #adafb240;
  border-radius: 0.25px;
}
.input-desc {
  border: 1px solid #757575;
  padding-inline: 1rem;
  width: 100%;
  border-radius: 0.25rem;
  height: 100px;
}
.write-button,
.read-button {
  padding: 4px 8px;
  border: 1px solid #59a40f;
  font-size: 12px;
  border-radius: 50px 0 0 50px;
  cursor: pointer;
}

.write-button {
  border-radius: 0 50px 50px 0;
}
.active {
  background-color: #59a40f;
  color: white;
}

.icon-add {
  display: flex;
  align-items: center;
  font-size: 1.5rem;
  color: var(--ion-color-primary);
  cursor: pointer;
}
.input-top {
  width: 100%;
  flex: 1 1 auto;
  max-width: 138px;
  border-color: none;
}

.top-row {
  display: flex;
  align-items: center;
  gap: 1rem;

  .permission-selects {
    display: flex;
    align-items: center;
    gap: 0.375rem;
  }
}
.custom-permission-select {
  width: 100%;
  flex: 1 1 auto;
  max-width: 138px;
}
.disabled {
  cursor: not-allowed;
}
.fs-16 {
  font-size: 1rem;
}
.trailing-section {
  display: flex;
  gap: 1rem;
}

.modal-content {
  padding: 0;
}

.content-wrapper {
  background-color: #ffffff;
  border: 0.0625rem solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 2rem 1rem;
  box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  ion-button {
    margin: 0;
  }
}
ion-icon.close-modal {
  font-size: 24px;
}
@media only screen and (max-width: 840px) {
  .top-row {
    flex-direction: column;

    align-items: start !important;
  }
  .custom-permission-select {
    width: 100%;
    flex: 1 1 auto;
    max-width: unset;
  }
  .ion-margin-start {
    margin: 0px !important;
  }
  .input-top {
    width: 100%;
    max-width: unset;
  }
  .description-input {
    flex: 1 1 auto;
    flex-wrap: wrap;
    color: black;
  }
}
</style>
