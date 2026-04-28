<template>
  <ion-content class="main-content" v-click-outside="handleBlurClickListener">
    <!-- Always visible searchbar -->
    <div class="searchbar-with-icon">
      <ion-searchbar
        ref="searchbar"
        v-model="searchTerm"
        class="custom-searchbar custom"
        :placeholder="`${
          name == 'Groups' ? $t('searchGroups') : $t('searchOrganizations')
        } ...`"
        @click="openDropdown"
        @ionInput="handleInput"
      ></ion-searchbar>

      <ion-icon v-if="!searchTerm" :icon="chevronDownOutline"></ion-icon>
    </div>

    <teleport to="body">
      <div v-if="isOpen" ref="dropdown" class="custom-dropdown" :style="dropdownStyle">
        <div class="custom-dropdown-body">
          <ion-item class="dropdown-item" v-if="!searchTerm" lines="full">
            <ion-checkbox
              label-placement="end"
              :checked="allChecked"
              @ionChange="selectAll($event)"
            >
              {{ name == 'Groups' ? $t('allGroups') : $t('allOrganizations') }}
            </ion-checkbox>
          </ion-item>

          <!-- Filtered list -->
          <ion-list>
            <ion-item
              v-for="permission in results"
              :key="permission.id"
              lines="full"
              class="dropdown-item"
            >
              <ion-checkbox
                label-placement="end"
                :checked="permission.added"
                @ionChange="(e) => handleChange(e, permission.id)"
              >
                {{ permission.label }}
              </ion-checkbox>
            </ion-item>
          </ion-list>
        </div>
        <!-- Footer -->
        <div class="custom-dropdown-footer">
          <ion-toolbar>
            <ion-buttons class="btn" slot="start">
              <ion-button fill="outline" @click="clearAll">{{ $t('clear') }}</ion-button>
            </ion-buttons>
            <ion-buttons slot="end">
              <ion-button fill="solid" class="btn" color="primary" @click="apply">{{
                $t('apply')
              }}</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </div>
      </div>
    </teleport>
  </ion-content>
</template>

<script lang="ts">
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
import { chevronDownOutline, search } from 'ionicons/icons'
export default {
  name: 'CustomDropdown',
  components: {
    IonContent,
    IonSearchbar,
    IonItem,
    IonCheckbox,
    IonList,
    IonToolbar,
    IonButtons,
    IonButton,
  },
  props: ['items', 'name'],
  data() {
    return {
      chevronDownOutline,
      localItems: [],
      results: [] as any[],
      searchTerm: '',
      isOpen: false,
      dropdownTop: 0,
      dropdownLeft: 0,
      dropdownWidth: 0,
    }
  },
  computed: {
    allChecked() {
      return this.localItems.every((p) => p.added)
    },
    dropdownStyle() {
      return {
        top: this.dropdownTop + 'px',
        left: this.dropdownLeft + 'px',
        width: this.dropdownWidth + 'px',
      }
    },
  },
  mounted() {
    this.localItems = [...this.items]
    this.results = [...this.localItems]
    document.addEventListener('click', this.handleGlobalClick)
  },
  beforeUnmount() {
    document.removeEventListener('click', this.handleGlobalClick)
  },
  emits: ['update'],
  methods: {
    openDropdown() {
      if (!this.isOpen) {
        const sb: HTMLElement = this.$refs.searchbar.$el
        const rect = sb.getBoundingClientRect()
        this.dropdownTop = rect.bottom + window.scrollY
        this.dropdownLeft = rect.left + window.scrollX
        this.dropdownWidth = rect.width
        this.localItems = [...this.items]
        this.results = [...this.localItems]
        this.isOpen = true
      }
    },
    handleInput(e) {
      const query = e.target.value.toLowerCase()
      if (query === '') {
        this.results = [...this.localItems]
      } else {
        this.results = this.localItems.filter((p) =>
          p.label.toLowerCase().includes(query)
        )
      }
    },
    selectAll(e) {
      const checked = e.detail.checked
      this.localItems = this.localItems.map((p) => ({ ...p, added: checked }))
      this.results = [...this.localItems]
    },
    handleChange(e, id) {
      const checked = e.detail.checked
      this.localItems = this.localItems.map((p) =>
        p.id === id ? { ...p, added: checked } : p
      )
      this.results = [...this.localItems]
    },
    clearAll() {
      this.localItems = this.localItems.map((p) => ({ ...p, added: false }))
      this.results = [...this.localItems]
      this.searchTerm = ''
    },
    apply() {
      this.$emit('update', this.results)
      this.isOpen = false
      this.searchTerm = null
    },
    handleBlurClickListener(event) {
      const searchbar = this.$refs.searchbar?.$el || this.$refs.searchbar
      const dropdown = this.$refs.dropdown

      if (searchbar?.contains(event.target) || dropdown?.contains(event.target)) {
        return
      }
      if (this.isOpen) {
        this.isOpen = false
        if (this.searchTerm) {
          this.searchTerm = ''
        }
        this.results = []
      }
    },
  },
}
</script>
<style scoped lang="scss">
.main-content {
  position: relative;
  min-height: 44px;
}
.searchbar-with-icon {
  position: relative;

  ion-icon {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none; // So clicks pass through
    font-size: 20px;
    color: var(--ion-color-primary);
    cursor: pointer;
  }
}

ion-content::part(scroll) {
  padding: 0px;
}

.custom-dropdown {
  position: absolute;
  margin-top: 5px; // Or fixed or relative to parent
  width: 100%;
  max-height: 300px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e0e0e0;
  background: white;
  box-shadow: 4px 4px 4px 0px #00000040;
  border: 1px solid #757575;
  z-index: 9999;
}

.custom-dropdown-body {
  flex: 1 1 auto;
  overflow-y: auto;

  &::-webkit-scrollbar {
    display: none;
  }

  scrollbar-width: none;
  -ms-overflow-style: none;
}

.dropdown-item::part(native) {
  background: transparent;
}

.custom-dropdown-footer {
  flex: 0 0 auto;
  display: flex;
  justify-content: space-between;
  padding: 0.25rem 1rem;
  background: #fff;
  box-shadow: 0px -2px 4px 0px #00000026;
  z-index: 1;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
}
ion-item::part(native) {
  background: transparent;
  border-radius: 0px;
  border-top: none;
  border-left: none;
  border-right: none;
}
ion-item {
  margin-bottom: 0px;
}
.custom {
  padding: 0px;
  border: 1px solid #757575;
  border-radius: 4px;
}
ion-list {
  padding: 0px;
}
ion-button {
  color: var(--ion-color-primary);
}
</style>
