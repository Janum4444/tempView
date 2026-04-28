<template>
  <div
    class="custom_select"
    :class="{ 'full-width': fullWidth }"
    data-testid="custom-select"
    ref="customSelect"
    v-click-outside="handleBlurClickListener"
    @keydown="showList && handleArrowUpDownListener($event)"
  >
    <div class="div-select-wrapper" :class="{ 'full-width': fullWidth }" v-if="!isMobile">
      <div
        class="select"
        :class="{
          'full-width': fullWidth,
          grey: greyBorder,
          readonly: readonly,
          showList: showList,
          roundedLeftCorners: roundedLeftCorners,
          roundedRightCorners: roundedRightCorners,
          omniSelect: omniSelect,
        }"
      >
        <input
          :class="{ selectedValue: selectedValue }"
          ref="searchBox"
          autocomplete="off"
          type="text"
          :name="display"
          :placeholder="
            selectedValue && selectedValue[display]
              ? selectedValue[display]
              : defaultSelected && defaultSelected[display]
              ? defaultSelected[display]
              : placeholderValue
              ? placeholderValue
              : $t('selectItem')
          "
          :disabled="readonly"
          v-model="searchTerm"
          @customSelectFocused="$emit('focused')"
          @focus="() => (showList = true)"
        />
        <ion-icon
          size="large"
          slot="end"
          :icon="
            showList
              ? (selectedValue?.[display] || defaultSelected?.[display] || searchTerm) &&
                !omniSelect
                ? closeOutline
                : icon || chevronUpOutline
              : (selectedValue?.[display] || defaultSelected?.[display] || searchTerm) &&
                !omniSelect
              ? closeOutline
              : icon || chevronDownOutline
          "
          :title="title"
          @click="toggleSelector"
        ></ion-icon>
        <ul v-if="showList" ref="dropdownList" @scroll="handleScroll">
          <li v-if="loading" class="d-flex justify-content-center align-items-center">
            {{ $t('loading') }}<ion-spinner name="dots" role="progressbar"></ion-spinner>
          </li>
          <li
            v-for="(item, index) in visibleList"
            :class="[{ active: activeIndex(index) }, { hovered: hoveredIndex === index }]"
            :key="item[keyField]"
            :value="isNaN(item[valueField]) ? item[valueField] : item[valueField]"
            :id="item[keyField]"
            role="option"
            aria-labelledby="dropdown-label"
            :tabindex="index"
            @click="readonly ? null : selectItem(item)"
            @mouseenter="hoveredIndex = index"
            @mouseleave="hoveredIndex = null"
            @keyup.enter.prevent="readonly ? null : selectItem(item)"
            @keydown.enter.prevent="readonly ? null : selectItem(item)"
          >
            {{ item[display] }}
          </li>
          <li v-if="shouldShowNoMatch && !loading">
            {{ !searchTerm ? $t('beginTypingToSearch') : $t('noMatchFound') }}
          </li>
        </ul>
      </div>
    </div>

    <!-- ...existing mobile select code... -->
    <ion-select
      interface="action-sheet"
      :key="selectKey"
      :placeholder="
        defaultSelected && defaultSelected[display]
          ? defaultSelected[display]
          : $t('select')
      "
      :toggle-icon="chevronDownOutline"
      :expanded-icon="chevronUpOutline"
      @ionChange="readonly ? null : handleChange($event)"
      @ionFocus="attachScrollListener"
      @ionBlur="removeScrollListener"
      :disabled="readonly"
      :cancelText="selectArray.length ? $t('cancel') : $t('noMatchFound')"
      v-if="isMobile"
    >
      <ion-select-option v-for="item in selectArray" :key="item[keyField]" :value="item">
        {{ item[display] }}
      </ion-select-option>
    </ion-select>
  </div>
</template>

<script lang="ts">
// This component accepts an array of objects to be displayed in a dropdown list.
// The array must contain a keyField and a valueField. The keyField is the unique
// identifier for the object and the valueField is the value of the item
// The display property is the value that will be displayed in the dropdown list
// The defaultSelected property is the object that will be selected by default
// The title property is the title of the dropdown list
// The searchFunction is a function that will be emitted when the user types in the search box

import { chevronDownOutline, chevronUpOutline, closeOutline } from 'ionicons/icons'
import { nextTick } from 'vue'
import { isPlatform } from '@ionic/vue'
import { IonSpinner, IonSelect, IonSelectOption, IonIcon } from '@ionic/vue'
export default {
  name: 'CustomSelect',
  emits: ['selectValue', 'focused', 'searchTerm', 'showDropDown', 'searchFunction'],
  props: {
    readonly: {
      type: Boolean,
      required: false,
    },
    selectArray: {
      type: Array,
      required: true,
    },
    defaultSelected: {
      type: Object,
      required: false,
    },
    title: {
      type: String,
      required: false,
    },
    keyField: {
      type: String,
      required: true,
    },
    valueField: {
      type: String,
      required: true,
    },
    display: {
      type: String,
      required: true,
    },
    fullWidth: {
      type: Boolean,
      required: false,
    },
    greyBorder: {
      type: Boolean,
      required: false,
    },
    placeholderValue: {
      type: String,
      required: false,
    },
    selectKey: { type: Number, required: false }, // Unique key to force re-render
    loading: {
      type: Boolean,
      required: false,
    },
    resetKey: {
      type: [String, Number],
      required: false,
    },
    icon: {
      type: [String, Object, null],
    },
    searchFunction: {
      type: Boolean,
      required: false,
    },
    resetValueOnSelect: {
      type: Boolean,
      required: false,
    },
    roundedLeftCorners: {
      type: Boolean,
      required: false,
      default: true,
    },
    roundedRightCorners: {
      type: Boolean,
      required: false,
      default: true,
    },
    omniSelect: {
      type: Boolean,
      required: false,
      default: false,
    },
  },
  data() {
    return {
      showList: false,
      selectedValue: (this.defaultSelected && this.defaultSelected[this.display]) || null,
      chevronDownOutline,
      chevronUpOutline,
      closeOutline,
      searchTerm: '',
      currentIndex: 0,
      hoveredIndex: null, // <-- add this
      originalValue: {},
      isLoading: false,
      debouncedSearch: null, // Placeholder for the debounced function
    }
  },
  computed: {
    visibleList() {
      if (!this.searchTerm || this.searchFunction) return this.selectArray
      return this.selectArray.filter((item) =>
        item[this.display].toLowerCase().includes(this.searchTerm.toLowerCase())
      )
    },

    shouldShowNoMatch() {
      // Show "no match found" if:
      // 1. There are no visible items AND
      // 2. Either there's a search term OR the original array is empty but we're showing the list
      return (
        this.visibleList.length === 0 &&
        (this.searchTerm || (this.selectArray.length === 0 && this.showList))
      )
    },

    isMobile() {
      return isPlatform('mobile') || isPlatform('hybrid')
    },
  },
  methods: {
    toggleSelector() {
      if (
        (this.selectedValue?.[this.display] ||
          this.defaultSelected?.[this.display] ||
          this.searchTerm) &&
        !this.omniSelect
      ) {
        this.selectedValue = null
        this.searchTerm = ''
        this.$emit('selectValue', {})
      } else {
        this.showList = !this.showList
      }
      if (this.showList && this.$refs.searchBox) {
        this.$refs.searchBox.focus()
      }
    },
    selectItem(value) {
      if (this.showList === true) {
        this.selectedValue = value
        this.searchTerm = ''
        this.$forceUpdate()
        this.$emit('selectValue', value)
        if (this.resetValueOnSelect) {
          this.selectedValue = ''
        }
        this.showList = false
        this.currentIndex = 0
        this.hoveredIndex = null
      }
    },
    handleChange(event) {
      this.$emit('selectValue', event.detail.value)
      this.$forceUpdate()
    },
    activeIndex(index: number) {
      return index === this.currentIndex
    },
    handleArrowUpDownListener(event) {
      const itemHeight = 40
      const { key } = event
      if (!this.showList || !this.visibleList.length) return
      const dropdownList = this.$refs.dropdownList
      switch (key) {
        case 'ArrowDown': {
          if (this.currentIndex === this.visibleList.length - 1) {
            this.currentIndex = 0
          } else {
            this.currentIndex++
          }
          this.hoveredIndex = this.currentIndex
          // Only scroll if the highlighted item is below the visible area
          if (dropdownList) {
            const visibleCount = Math.floor(dropdownList.clientHeight / itemHeight)
            if (
              this.currentIndex >=
              visibleCount + Math.floor(dropdownList.scrollTop / itemHeight)
            ) {
              dropdownList.scrollTop += itemHeight
            }
          }
          event.preventDefault()
          break
        }
        case 'ArrowUp': {
          if (this.currentIndex === 0) {
            this.currentIndex = this.visibleList.length - 1
          } else {
            this.currentIndex--
          }
          this.hoveredIndex = this.currentIndex
          // Only scroll if the highlighted item is above the visible area
          if (dropdownList) {
            const visibleCount = Math.floor(dropdownList.clientHeight / itemHeight)
            if (this.currentIndex < Math.floor(dropdownList.scrollTop / itemHeight)) {
              dropdownList.scrollTop -= itemHeight
            }
          }
          event.preventDefault()
          break
        }
        case 'Enter': {
          if (this.visibleList[this.currentIndex]) {
            this.selectItem(this.visibleList[this.currentIndex])
          }
          event.preventDefault()
          break
        }
        case 'Escape': {
          this.showList = false
          event.stopPropagation()
          event.stopImmediatePropagation()
          break
        }
        case 'Tab': {
          this.showList = false
          event.stopPropagation()
          event.stopImmediatePropagation()
          break
        }
        default:
          break
      }
    },
    handleBlurClickListener() {
      if (this.showList) {
        this.showList = false
        // Don't clear search term if using search function (external search)
        if (this.searchTerm !== '' && !this.searchFunction) {
          this.searchTerm = ''
        }
      }
    },
    scrollToIndex(index, itemHeight) {
      const dropdownList = this.$refs.dropdownList
      if (dropdownList) {
        const offset = index * itemHeight
        dropdownList.scrollTop = offset
      }
    },
    handleScroll() {
      if (this.isLoading || this.isFetchingMore) return // Prevent fetching while loading

      if (this.scrollTimeout) cancelAnimationFrame(this.scrollTimeout)

      this.scrollTimeout = requestAnimationFrame(() => {
        const dropdownList = this.$refs.dropdownList
        if (!dropdownList) return

        const { scrollTop, scrollHeight, clientHeight } = dropdownList
        const isScrollingDown = scrollTop > this.lastScrollTop // Check direction

        if (isScrollingDown && scrollTop + clientHeight >= scrollHeight - 10) {
          this.isFetchingMore = true

          this.$emit('fetchMore') // Fetch more data
          setTimeout(() => {
            this.isFetchingMore = false // Reset fetching state after a delay
          }, 500) // Adjust debounce time as needed
        }

        this.lastScrollTop = scrollTop // Update last scroll position
      })
    },
    handleIonScroll(event) {
      if (this.isLoading || this.isFetchingMore) return // Prevent fetching while loading

      if (this.scrollTimeout) cancelAnimationFrame(this.scrollTimeout)

      this.scrollTimeout = requestAnimationFrame(() => {
        const actionSheet = document.querySelector('.action-sheet-group') // Target Ion Select dropdown
        if (!actionSheet) return

        const { scrollTop, scrollHeight, clientHeight } = actionSheet
        const isScrollingDown = scrollTop > this.lastScrollTop // Check direction

        if (isScrollingDown && scrollTop + clientHeight >= scrollHeight - 10) {
          this.isFetchingMore = true
          this.$emit('fetchMore') // Fetch more data
          setTimeout(() => {
            this.isFetchingMore = false // Reset fetching state after a delay
          }, 500)
        }
        this.lastScrollTop = scrollTop // Update last scroll position
      })
    },
    async attachScrollListener() {
      await nextTick() // Ensure the DOM is updated
      setTimeout(() => {
        const actionSheet = document.querySelector('.action-sheet-group')
        if (actionSheet) {
          actionSheet.addEventListener('scroll', this.handleIonScroll, {
            passive: true,
            capture: true,
          })
        }
      }, 500) // Delay to ensure modal is fully opened
    },
    removeScrollListener() {
      const actionSheet = document.querySelector('.action-sheet-group')
      if (actionSheet) {
        actionSheet.removeEventListener('scroll', this.handleIonScroll)
      }
    },
    // Add a debounce utility function
    debounce(func, wait) {
      let timeout
      return function (...args) {
        clearTimeout(timeout)
        timeout = setTimeout(() => func.apply(this, args), wait)
      }
    },
    handleDebouncedSearch(searchTerm) {
      if (
        searchTerm.length >= 3 ||
        (this.previousSearchTerm?.length >= 3 && searchTerm.length < 3)
      ) {
        this.$emit('searchFunction', searchTerm)
      }
      this.previousSearchTerm = searchTerm // Track the previous search term
    },
  },
  watch: {
    searchTerm: {
      immediate: true,
      handler(newVal) {
        if (!this.debouncedSearch) {
          this.debouncedSearch = this.debounce(this.handleDebouncedSearch, 300) // 300ms debounce
        }
        this.debouncedSearch(newVal)
      },
    },

    showList(val) {
      this.$emit('showDropDown', this.showList)
      if (val) {
        this.currentIndex = 0
        this.hoveredIndex = 0
      } else {
        this.currentIndex = 0
        this.hoveredIndex = null
      }
    },

    resetKey() {
      this.selectedValue = null
      this.searchTerm = ''
    },
  },

  created() {
    this.originalValue = this.defaultSelected
    this.previousSearchTerm = '' // Initialize previous search term
  },
  components: {
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonIcon,
  },
}
</script>

<style scoped lang="scss">
//.active,
// li.hovered {
//   background-color: rgba(var(--ion-color-primary-rgb), 0.1) !important;
// }
// li:hover {
//   background-color: rgba(var(--ion-color-primary-rgb), 0.1) !important;
// }
.custom_select div.select.readonly {
  pointer-events: none;
  background-color: #eaeaea;
}

.infinite-loading-spinner,
.infinite-loading-text {
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.infinite-loading-spinner {
  margin-top: 10px;
}

.infinite-loading-container {
  padding: 10px;
}
</style>
