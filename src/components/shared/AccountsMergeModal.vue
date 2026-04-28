<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ $t('mergeUserAccount') }}</ion-title>
      <ion-sub-title class="subtitle-header">{{
        $t('accountMergeModalSubTittle')
      }}</ion-sub-title>
      <ion-buttons slot="end" v-if="!showOptionsMenu">
        <ion-button @click="cancel" fill="clear">
          <ion-icon :icon="closeOutline"></ion-icon>
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  <ion-content class="asure-portal-app">
    <ion-grid>
      <div class="container">
        <div class="container-header">
          <ion-icon class="icon-info" :icon="informationCircleOutline"></ion-icon>
          <p>{{ $t('mergeYourUserAccounts') }}</p>
        </div>
        <div v-show="!showOptionsMenu" class="container-content">
          <p class="credential-title">
            {{ $t('enterCredentials') }}
          </p>
          <p class="message">
            {{ $t('enterCredentialsForMerge') }}
            <span class="tooltip-p"
              ><ion-icon :icon="informationCircleOutline" class="icon-remove"> </ion-icon>
              <span class="tooltip-custom">
                {{ $t('pleaseEnterTheUsernameAndPasswordTooltip') }}
              </span>
            </span>
          </p>

          <div v-for="(value, count) in allRecords" :key="count">
            <ion-row>
              <ion-col size="8" size-md="3.5">
                <div class="fieldset">
                  <div class="disp-sb-c">
                    <ion-label>{{ $t('selectAplication') }}</ion-label>
                    <div v-if="isMobile" class="iconCol">
                      <ion-icon class="icon-orange" :icon="timerOutline"></ion-icon>

                      <ion-icon
                        :class="allRecords.length > 1 ? '' : 'icon-disable'"
                        class="icon-remove"
                        :icon="removeCircleOutline"
                        @click="
                          () => {
                            allRecords.length > 1 ? removeAccountform(count) : null
                          }
                        "
                      ></ion-icon>
                    </div>
                  </div>
                  <CustomSelect
                    v-if="!isMobile"
                    :class="[
                      hasError(count, 'domains') && !isMobile ? 'icon-bottom' : '',
                      value.application ? 'selectedColor' : '',
                    ]"
                    :selectArray="applications"
                    :defaultSelected="
                      applications.find((item) => {
                        return item.value === value.application
                      }) || null
                    "
                    keyField="id"
                    valueField="value"
                    display="label"
                    title="Applications"
                    :key="allRecords.length"
                    :fullWidth="true"
                    :greyBorder="true"
                    @selectValue="
                      (item) => {
                        value.application = item.value
                        clearError(count, 'application')
                      }
                    "
                  />

                  <div
                    v-else
                    class="select-mb-div"
                    @click="toggleDropDown('application', count)"
                  >
                    <input
                      type="text"
                      id="domains"
                      v-model="value.application"
                      :placeholder="$t('selectYourAplication')"
                      class="select-style"
                      :class="value.application ? 'color-primary' : ''"
                      readonly
                    />
                    <span class="icon-select-position">
                      <ion-icon class="icon-remove" :icon="chevronDownOutline"></ion-icon>
                    </span>
                  </div>
                </div>
              </ion-col>

              <ion-col size="8" size-md="3.5">
                <div class="fieldset">
                  <ion-label class="required">{{ $t('selectDomains') }}</ion-label>
                  <CustomSelect
                    v-if="!isMobile"
                    :class="[value.domains ? 'selectedColor' : '']"
                    :selectArray="domains"
                    :defaultSelected="
                      domains.find((item) => {
                        return item.value === value.domains
                      }) || null
                    "
                    keyField="id"
                    valueField="value"
                    display="label"
                    title="Domains"
                    :key="allRecords.length"
                    :fullWidth="true"
                    :greyBorder="true"
                    @selectValue="
                      (item) => {
                        value.domains = item.value
                        clearError(count, 'domains')
                      }
                    "
                  />

                  <div
                    v-else
                    class="select-mb-div"
                    @click="toggleDropDown('domains', count)"
                  >
                    <input
                      type="text"
                      id="domains"
                      v-model="value.domains"
                      :placeholder="$t('selectURL')"
                      class="select-style"
                      :class="value.application ? 'color-primary' : ''"
                      readonly
                    />
                    <span class="icon-select-position">
                      <ion-icon class="icon-remove" :icon="chevronDownOutline"></ion-icon>
                    </span>
                  </div>
                </div>

                <p v-if="hasError(count, 'domains')" class="error">
                  {{ allErrors[count].domains }}
                </p>
              </ion-col>

              <ion-col
                v-if="!isMobile"
                size="8"
                size-md="1"
                class="iconCol"
                :class="hasError(count, 'domains') ? 'icon-bottom' : ''"
              >
                <div class="icon-web-align">
                  <ion-icon class="icon-orange" :icon="timerOutline"></ion-icon>

                  <ion-icon
                    :class="allRecords.length > 1 ? '' : 'icon-disable'"
                    @click="
                      () => {
                        allRecords.length > 1 ? removeAccountform(count) : null
                      }
                    "
                    class="icon-remove"
                    :icon="removeCircleOutline"
                  ></ion-icon>
                </div>
              </ion-col>
            </ion-row>
            <ion-row>
              <ion-col size="8" size-md="3.5">
                <div class="fieldset">
                  <div class="input-app-user">
                    <ion-label class="input-app-user-label"
                      >{{ $t('enterApplicationUsername') }}
                    </ion-label>
                    <ion-label class="required"></ion-label>
                  </div>
                  <input
                    :placeholder="$t('enterApplicationUsername')"
                    @click.right.prevent
                    @input="clearError(count, 'username')"
                    v-model="value.username"
                  />
                </div>
                <p v-if="hasError(count, 'username')" class="error">
                  {{ allErrors[count].username }}
                </p>
              </ion-col>

              <ion-col size="8" size-md="3.5">
                <div class="fieldset">
                  <ion-label class="required"
                    >{{ $t('enterApplicationPassword') }} <sup></sup
                  ></ion-label>
                  <input
                    type="password"
                    data-testid="ddModal-confirm-input"
                    placeholder="****************"
                    @click.right.prevent
                    @copy.prevent
                    @paste.prevent
                    @input="clearError(count, 'password')"
                    v-model="value.password"
                  />
                </div>
                <p v-if="hasError(count, 'password')" class="error">
                  {{ allErrors[count].password }}
                </p>
              </ion-col>
            </ion-row>
            <hr style="width: 100%" />
          </div>
          <ion-buttons v-if="!isMobile" :class="counter !== 1 ? '' : 'offset-btn'">
            <ion-button class="btn btn-primary cloud" @click="() => validate(true)">
              {{ $t('addNewAccount') }}
            </ion-button>
          </ion-buttons>
        </div>
        <div v-show="showOptionsMenu" class="container-content mobile-select">
          <ul class="list-dropdown-ul">
            <li
              v-for="item in dropDownList"
              @click="setDataDropDown(item)"
              :class="
                (
                  dropdownIndex <= counter - 1 && dropDownType === 'domains'
                    ? allRecords[dropdownIndex].domains === item.value
                    : allRecords[dropdownIndex].application === item.value
                )
                  ? 'active-dropdowm'
                  : ''
              "
              :key="item.value"
            >
              {{ item.label }}
            </li>
          </ul>
        </div>
      </div>
    </ion-grid>
  </ion-content>
  <ion-footer v-if="!showOptionsMenu">
    <ion-toolbar>
      <div class="d-flex flex-column">
        <div
          v-if="isMobile"
          class="full-width-footer-button"
          style="margin-bottom: 1.5rem"
        >
          <ion-button
            class="btn btn-primary cloud full-width-btn"
            @click="() => validate(true)"
          >
            {{ $t('addNewAccount') }}
      </ion-button>
        </div>
        <div class="d-flex flex-row footer-align full-width-footer-button">
          <ion-buttons slot="start" class="asure-portal-app">
            <ion-button class="btn btn-link cloud footer-buttons" @click="cancel">
              {{ $t('cancel') }}
            </ion-button>
          </ion-buttons>
          <ion-buttons slot="end" class="asure-portal-app">
            <ion-button class="btn btn-primary cloud footer-buttons" @click="fetchApi">
              {{ $t('mergeAccounts') }}
            </ion-button>
          </ion-buttons>
        </div>
      </div>
    </ion-toolbar>
  </ion-footer>
</template>

<script lang="ts">
export interface Status {
  id: string
  value: string
}

import {
  closeOutline,
  removeCircleOutline,
  timerOutline,
  chevronDownOutline,
  informationCircleOutline,
} from 'ionicons/icons'
import { modalController } from '@ionic/vue'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { useAuthStore } from '@/store/auth'
import { mapStores } from 'pinia'

export default {
  components: {
    CustomSelect,
  },
  data() {
    return {
      windowWidth: window.innerWidth,
      closeOutline,
      removeCircleOutline,
      timerOutline,
      chevronDownOutline,
      informationCircleOutline,
      domains: [
        { id: 0, value: '', label: this.$t('selectURL') },
        { id: 1, value: 'apple', label: 'apple' },
        { id: 2, value: 'banana', label: 'banana' },
        { id: 3, value: 'cherry', label: 'cherry' },
        { id: 4, value: 'grape', label: 'grape' },
        { id: 5, value: 'orange', label: 'orange' },
        { id: 6, value: 'mango', label: 'mango' },
        { id: 7, value: 'pear', label: 'pear' },
      ],
      applications: [
        { id: 0, value: '', label: this.$t('selectYourAplication') },
        { id: 1, value: 'apple', label: 'apple' },
        { id: 2, value: 'banana', label: 'banana' },
        { id: 3, value: 'cherry', label: 'cherry' },
        { id: 4, value: 'grape', label: 'grape' },
        { id: 5, value: 'orange', label: 'orange' },
        { id: 6, value: 'mango', label: 'mango' },
        { id: 7, value: 'pear', label: 'pear' },
      ],

      allRecords: [{ application: '', domains: '', username: '', password: '' }],
      allErrors: [
        {
          application: null,
          domains: null,
          username: null,
          password: null,
        },
      ],
      saveError: false,
      showOptionsMenu: false,
      dropDownType: '',
      dropDownList: [],
      dropdownIndex: 1,
    }
  },
  computed: {
    isMobile() {
      return this.windowWidth < 765
    },
    counter() {
      return this.allRecords.length
    },
    ...mapStores(useAuthStore),
  },
  methods: {
    async fetchApi() {
      const response = await fetch(
        'https://api.developer.dev.asurehcm.com/gql/graphql/ui-datastore/application-metadata'
      )

    },
    setDataDropDown(item) {
      switch (this.dropDownType) {
        case 'domains':
          this.allRecords[this.dropdownIndex].domains = item.value
          this.clearError(this.dropdownIndex, 'domains')
          break
        case 'application':
          this.allRecords[this.dropdownIndex].application = item.value
          this.clearError(this.dropdownIndex, 'application')
          break
        default:
          this.dropDownList = []
      }
      this.toggleDropDown('', -1)
    },
    toggleDropDown(type: string, index: number) {
      this.dropDownType = type
      this.dropdownIndex = index
      switch (this.dropDownType) {
        case 'domains':
          this.dropDownList = this.domains
          break
        case 'application':
          this.dropDownList = this.applications
          break
        default:
          this.dropDownList = []
      }
      this.showOptionsMenu = !this.showOptionsMenu
    },
    async cancel() {
      modalController.dismiss({ role: 'cancel' })
    },
    hasError(index: number, field: string) {
      return this.allErrors[index]?.[field]
    },

    removeAccountform(index: number) {
      this.allRecords.splice(index, 1)
      this.allErrors.splice(index, 1)
    },
    checkError() {
      const fieldsToValidate = {
        domains: this.$t('pleaseSelectDomain'),
        username: this.$t('pleaseEnterUsername'),
        password: this.$t('pleaseEnterPassword'),
      }
      for (let count = 0; count < this.counter; count++) {
        let record = this.allRecords[count]
        let errors = this.allErrors[count]
        for (const field in fieldsToValidate) {
          if (!record[field]) {
            errors[field] = fieldsToValidate[field]
            this.saveError = true
          } else {
            errors[field] = null
          }
        }
      }
    },

    validate(add: boolean = false) {
      this.saveError = false
      this.checkError()
      if (!this.saveError && add) {
        this.allRecords.push({ application: '', domains: '', username: '', password: '' })
        this.allErrors[this.counter - 1] = {
          application: null,
          domains: null,
          username: null,
          password: null,
        }
        this.saveError = false
      } else if (!this.saveError) {
        this.getlists()
        this.cancel()
      }
    },
    clearError(index: number, field: string) {
      if (this.allErrors[index]) {
        this.allErrors[index][field] = null
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.subtitle-header {
  margin: 0.625rem 0 0.0625rem 0;
}
ion-grid {
  height: 100%;
  margin-right: 2rem;
  .container {
    display: flex;
    flex-direction: column;
    border: solid 1px rgb(207, 207, 207);
    border-radius: 10px;
    background-color: white;
    padding: 0rem;
    height: 100%;
    .container-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 2rem;
      margin-top: 0rem;
      overflow-y: auto;
      ul {
        list-style: none;
        padding: 0;
        margin: 0;

        li {
          box-shadow: none !important;
          border: none !important;
          margin: 0 0.25rem;
          background: transparent;
          padding: 8px;
          cursor: pointer;
        }
        .active-dropdowm {
          background-color: #e0f7fa;
          color: var(--ion-color-primary);
        }
      }
    }
    .container-header {
      height: 2rem;
      display: flex;
      justify-content: center;
      text-align: center;
      gap: 0.5rem;
      align-items: center;
      background-color: var(--ion-color-primary);
      border-radius: 10px 10px 0px 0px;
      color: white;
      p {
        margin: 0;
      }
    }
  }
}
.credential-title {
  font-family: Poppins;
  font-weight: 500;
  font-size: 1.25rem;
  line-height: 1.25rem;
  color: #000000cc;
}
.message {
  line-height: 1rem;
  font-size: 14px;
  color: #000000cc;
  align-items: center;
  display: flex;
}
.footer-align {
  justify-content: space-between;
}
::v-deep {
  .custom_select {
    ul li {
      box-shadow: none !important;
      border: none !important;
      margin: 0rem 0.25rem;
      &:hover {
        background-color: #e0f7fa;
      }
    }
    li.active {
      background-color: #e0f7fa;
      color: var(--ion-color-primary);
    }
    &.custom_select.selectedColor {
      input::placeholder {
        color: var(--ion-color-primary);
      }
    }
  }
  .custom_select ion-select {
    margin: 0rem 0.25rem;
    &:hover {
      background-color: #e0f7fa;
      color: var(--ion-color-primary);
    }
    &:placeholder {
      color: var(--ion-color-primary);
    }
  }
  .custom_select ion-icon {
    color: var(--ion-color-primary);
  }
}
p.error {
  margin: 0;
  padding: 0;
  color: var(--color-danger-500);
  font-size: 0.75rem;
}
.tooltip-p {
  position: relative;
  display: inline-block;
  .tooltip-custom {
    visibility: hidden;
    background-color: rgb(207, 207, 207);
    font-size: 0.75rem;
    border-radius: 4px;
    padding: 0.5rem;
    position: absolute;
    z-index: 1000;
    width: max-content;
    max-width: 250px;
    bottom: calc(100% + 5px);
    left: 50%;
    transform: translateX(-50%);
    opacity: 0;
    transition: opacity 0.5s ease, visibility 0.5s ease;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
    &::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      margin-left: -5px;
      border-width: 5px;
      border-style: solid;
      border-color: rgb(207, 207, 207) transparent transparent transparent;
    }
  }
  &:hover .tooltip-custom {
    visibility: visible;
    opacity: 1;
  }
  @media (max-width: 767px) {
    .tooltip-custom {
      max-width: 80%;
      left: 50%;
      padding: 0.5rem;
      font-size: 0.6875rem;
      bottom: calc(100% + 12px);
      &::after {
        display: none;
      }
    }
    vertical-align: middle;
    display: block;
    width: 100%;
  }
}

ion-content {
  overflow: hidden !important;
  &::part(scroll) {
    padding-inline-end: 0rem;
    height: 100%;
  }
}
.offset-btn {
  margin-top: auto;
  align-self: flex-start;
}
.fieldset {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 98%;
}
ion-row {
  margin: 1rem 0rem;
  &:has(.iconCol) {
    display: flex;
    align-items: end;
  }
}
.color-primary {
  color: var(--ion-color-primary) !important;
}
.icon-bottom {
  margin-bottom: 1.1rem;
}
.full-width-footer-button {
  width: 100%;
  padding: 0 1rem;
  display: flex;
}
.full-width-btn {
  width: 100%;
  font-size: 1rem;
}
.select-style {
  width: 100%;
  padding: 8px 35px 8px 8px;
  outline: none;
  transition: border-color 0.3s, box-shadow 0.3s;
  color: var(--ion-color-primary) !important;
}
.icon-disable {
  opacity: 0.5;
}
.icon-info {
  color: white;
  font-size: 24px;
}
.disp-sb-c {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.icon-orange {
  color: orange;
  font-size: 24px;
  margin-inline: 0.75rem;
  cursor: pointer;
}
.icon-remove {
  color: var(--ion-color-primary);
  font-size: 24px;
  cursor: pointer;
}
.select-mb-div {
  position: relative;
  display: flex;
  align-items: center;
}
.icon-select-position {
  position: absolute;
  right: 10px;
  cursor: pointer;
  top: 10px;
}
.icon-web-align {
  display: flex;
  justify-content: space-around;
  align-items: center;
  max-width: fit-content;
  padding-bottom: 10px;
}
.input-app-user {
  display: flex;
  justify-content: flex-start;
  align-items: flex-end;
}
.input-app-user-label {
  overflow: hidden;
  text-overflow: ellipsis;
  width: fit-content;
  white-space: nowrap;
}
.list-dropdown-ul {
  list-style-type: none;
  padding: 0px;
  margin: 0px;
}
.footer-buttons {
  // font-size: clamp(12px, 0.5vw + 10px, 16px);
  white-space: nowrap;
  // padding: 8px 12px;
}
@media only screen and (max-width: 767px) {
  ion-grid {
    min-height: calc(100vh - 280px);
    margin-right: 0rem;
  }
  .container-content {
    max-height: calc(100vh - 280px);
  }
  .container {
    height: calc(100vh - 280px);
  }

  ion-row {
    margin: 0;
  }
  ion-content::part(scroll) {
    padding-inline-end: var(--padding-end);
  }

  ion-content {
    overflow: hidden;
  }
  .message {
    display: block;
  }
}
</style>
