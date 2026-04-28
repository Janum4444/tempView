<template>
  <div class="main-content" v-click-outside="handleBlurClickListener">
    <!-- Always visible searchbar -->
    <div class="searchbar-with-icon" :class="{ readonly: readonly }">
      <ion-searchbar
        :class="{ 'selected-value': defaultSelected?.label }"
        ref="searchbar"
        v-model="searchTerm"
        class="custom-searchbar custom"
        :placeholder="defaultSelected?.label || ''"
        @click="openDropdown"
        @ionInput="handleInput"
      ></ion-searchbar>
      <ion-icon v-if="!isOpen" :icon="chevronDownOutline" class="chevron-icon"></ion-icon>
      <ion-icon v-else :icon="chevronUpOutline" class="chevron-icon"></ion-icon>
    </div>
    <teleport to="body">
      <div v-if="isOpen" ref="dropdown" class="custom-dropdown" :style="dropdownStyle">
        <div class="custom-dropdown-body">
          <!-- Filtered list -->
          <ion-list>
            <ion-item
              v-if="deselectItem"
              lines="full"
              class="dropdown-item deselect-item"
              @click="handleChange({})"
            >
              {{ $t('selectItem') }}
            </ion-item>
            <ion-item
              v-for="item in results"
              :key="item.id"
              lines="full"
              class="dropdown-item"
              @click="handleChange(item)"
            >
              {{ item.label }}
            </ion-item>
          </ion-list>
        </div>
        <!-- Footer -->
        <div class="custom-dropdown-footer" @click="createNewItem">
          <ion-icon :icon="addCircleOutline"></ion-icon>Add New Item
        </div>
      </div>
    </teleport>
  </div>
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
import { chevronDownOutline, chevronUpOutline, addCircleOutline } from 'ionicons/icons'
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
  props: ['items', 'name', 'readonly', 'defaultSelected', 'deselectItem'],
  data() {
    return {
      chevronDownOutline,
      addCircleOutline,
      localItems: [],
      results: [] as any[],
      searchTerm: '',
      isOpen: false,
      dropdownTop: 0,
      dropdownLeft: 0,
      dropdownWidth: 0,
      chevronUpOutline,
    }
  },
  computed: {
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
  emits: ['update', 'addNewItem'],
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
    handleChange(item) {
      this.$emit('update', item)
      this.isOpen = false
      this.searchTerm = ''
    },
    createNewItem() {
      this.$emit('addNewItem', this.searchTerm)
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
  --margin: 0;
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
:deep {
  .readonly {
    pointer-events: none;
    input {
      background-color: #fff !important;
    }
  }

  .custom-searchbar {
    --background: #fff;
    --color: black;
    --placeholder-color: black;
    --icon-color: black;
    --clear-button-color: black;
    --placeholder-opacity: 1;
    border-radius: 0.25rem;
    font-size: 1rem;
    input {
      border: 1px solid #757575;
      color: black !important;
      padding-inline-start: 0.4375rem;
      padding-inline-end: 2rem;
      border-radius: 0.25rem !important;
    }

    ion-icon {
      display: none !important;
    }
  }
  .selected-value {
    --placeholder-color: black !important;
  }
}
ion-searchbar::part(input) {
  color: black;
}
.chevron-icon {
  font-size: 16px !important;
}

.custom-dropdown {
  position: absolute;
  width: 100%;
  max-height: 300px;
  display: flex;
  flex-direction: column;
  background: white;
  box-shadow: 4px 4px 4px 0px #00000040;
  border-radius: 0 0 0.25rem 0.25rem;
  z-index: 9999;
}
.deselect-item {
  color: var(--ion-color-primary);
}
.custom-dropdown-body {
  flex: 1 1 auto;
  overflow-y: auto;
  border: 1px solid #757575;
  border-bottom: none;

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
  justify-content: center;
  gap: 4px;
  background: #fff;
  box-shadow: 0px -2px 4px 0px #00000026;
  z-index: 1;
  border-radius: 0 0 0.25rem 0.25rem;
  cursor: pointer;
  padding: 16px 3px;
  align-items: center;
  font-size: 14px;
  color: var(--ion-color-primary);
  border: 1px solid #757575;
  border-top: none;

  ion-icon {
    font-size: 20px;
  }
}
ion-item::part(native) {
  padding-inline: 10px;
  background: transparent;
  border-radius: 0px;
  border-top: none;
  border-left: none;
  border-right: none;
}
ion-item {
  margin-bottom: 0px;
  &:hover {
    background-color: #e0f7fa;
    cursor: pointer;
    font-weight: 500;
  }
}
.custom {
  padding: 0px;
}
ion-list {
  padding: 0px;
}
ion-button {
  color: var(--ion-color-primary);
}

ion-list {
  border: none;
}
ion-item {
  --border-color: #757575;
}
</style>
