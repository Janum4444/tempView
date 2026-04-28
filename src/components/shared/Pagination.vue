<template>
  <div class="pagination-container"> 
    <div class="pagination" tabindex="0" @keydown="handleKeyDown">
      <!-- selector for perpage by 10's-->
      <span class="items-per-page" data-testid="itemsPerPage">
        Per Page
        <span class="select">
          <CustomSelect
            :selectArray="itemsPerPageOptions"
            :defaultSelected="defaultItemsPerPage"
            keyField="id"
            valueField="value"
            display="label"
            omniSelect
            @selectValue="updateItemsPerPage"
            :selectKey="selectKey"
          />
        </span>
      </span>

      <span class="navigation">
        <span
          class="firstPage"
          data-testid="firstPage"
          :class="isFirstPage ? 'disabled' : ''"
          tabindex="-1"
          @click="firstPage"
        >
          <img :src="firstPageIcon" />
        </span>

        <span
          class="nextPrevious"
          data-testid="prevPage"
          :class="isFirstPage ? 'disabled' : ''"
          tabindex="-1"
          @click="prevPage"
        >
          <ion-icon :icon="chevronBackOutline" />
        </span>

        <span
          class="page-button"
          v-if="!isFirstPage"
          @click="updatePage(safeCurrentPage - 1)"
          tabindex="-1"
        >
          {{ safeCurrentPage - 1 }}
        </span>

        <span class="active page-button" data-testid="currentPage">
          {{ safeCurrentPage }}
        </span>

        <span
          class="page-button"
          v-if="!isLastPage"
          @click="updatePage(safeCurrentPage + 1)"
          tabindex="-1"
        >
          {{ safeCurrentPage + 1 }}
        </span>

        <span
          tabindex="-1"
          data-testid="nextPage"
          class="nextPrevious"
          :class="isLastPage ? 'disabled' : ''"
          @click="nextPage"
        >
          <ion-icon :icon="chevronForwardOutline" />
        </span>

        <span
          tabindex="-1"
          data-testid="lastPage"
          class="lastPage"
          :class="isLastPage ? 'disabled' : ''"
          @click="lastPage"
        >
          <img :src="lastPageIcon" />
        </span>
      </span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons'
import CustomSelect from '@/components/shared/CustomSelect.vue'
import { IonIcon } from '@ionic/vue'

export default defineComponent({
  name: 'Pagination',
  components: {
    CustomSelect,
    IonIcon,
  },
  props: {
    currentPage: {
      type: Number,
      required: true,
    },
    totalPages: {
      type: Number,
      required: true,
    },
    itemsPerPage: {
      type: Number,
      required: true,
    },
  },
  emits: ['updateCurrentPage', 'updateItemsPerPage'],
  data() {
    return {
      chevronBackOutline,
      chevronForwardOutline,
      selectKey: 0,
      itemsPerPageOptions: [
        { id: '10', value: 10, label: '10' },
        { id: '25', value: 25, label: '25' },
        { id: '50', value: 50, label: '50' },
        { id: '100', value: 100, label: '100' },
      ],
      firstPageIcon: new URL('@/assets/svg/doublechevronleft.svg', import.meta.url).href,
      lastPageIcon: new URL('@/assets/svg/doublechevronright.svg', import.meta.url).href,
    }
  },
  computed: {
    defaultItemsPerPage() {
      return (
        this.itemsPerPageOptions.find(
          (option) => option.value === Number(this.itemsPerPage)
        ) ?? this.itemsPerPageOptions[0]
      )
    },
    numericCurrentPage() {
      return Number(this.currentPage)
    },
    numericTotalPages() {
      return Number(this.totalPages)
    },
    safeTotalPages() {
      return Math.max(1, this.numericTotalPages || 0)
    },
    safeCurrentPage() {
      return Math.min(Math.max(1, this.numericCurrentPage || 1), this.safeTotalPages)
    },
    isFirstPage() {
      return this.safeCurrentPage <= 1
    },
    isLastPage() {
      return this.safeCurrentPage >= this.safeTotalPages
    },
  },
  methods: {
    firstPage() {
      if (!this.isFirstPage) this.$emit('updateCurrentPage', 1)
    },
    prevPage() {
      if (!this.isFirstPage) this.$emit('updateCurrentPage', this.safeCurrentPage - 1)
    },
    nextPage() {
      if (!this.isLastPage) this.$emit('updateCurrentPage', this.safeCurrentPage + 1)
    },
    lastPage() {
      if (!this.isLastPage) this.$emit('updateCurrentPage', this.safeTotalPages)
    },
    updatePage(page: number) {
      // Ensure page is treated as a number
      const selectedPage = Math.min(Math.max(1, Number(page)), this.safeTotalPages)
      this.$emit('updateCurrentPage', selectedPage)
    },
    updateItemsPerPage(value) {
      this.$emit('updateItemsPerPage', value.value)
      this.selectKey++ // Force re-render of CustomSelect
    },
    handleKeyDown(event) {
      switch (event.key) {
        case 'ArrowLeft':
          this.prevPage()
          break
        case 'ArrowRight':
          this.nextPage()
          break
        default:
          break
      }
    },
  },
})
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-top: 1rem;
}
.pagination {
  width: fit-content;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
}

.page-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0rem 0.5rem;
}

span.active {
  background-color: var(--ion-color-primary);
  border-radius: 5px;
  color: #ffffff;
  height: 1.75rem;
  font-size: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
span.inActive {
  background-color: transparent;
}

span:hover {
  cursor: pointer;
}

.items-per-page {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-data {
  display: flex;
  align-items: center;
}
.select {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 1.75rem;
  width: 8rem; /* Adjust width as needed */
}
.nextPrevious {
  color: var(--ion-color-primary);
  cursor: pointer;
}
.nextPrevious.disabled {
  color: #757575;
  cursor: not-allowed;
}
ion-icon {
  font-size: 1.5rem;
}
.navigation {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.navigation > span {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  height: 1.75rem;
}
.firstPage ion-icon,
.lastPage ion-icon {
  width: 1.5rem;
  font-size: 1.1rem;
}

.firstPage.disabled img,
.lastPage.disabled img {
  filter: grayscale(100%);
}
</style>
