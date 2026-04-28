<template>
  <div class="select-container">
    <div class="select-wrapper" @click="toggleDropdown" ref="selectWrapper">
      <div class="select-input">
        <img src="@/assets/svg/search-icon.svg" alt="Search Icon" class="search-icon" />
        <input
          type="text"
          :placeholder="placeholder"
          v-model="searchQuery"
          @input="filterUsers"
          @focus="openDropdown"
          class="input-field"
        />
        <img
          src="@/assets/svg/dropdown-arrow.svg"
          alt="Dropdown Icon"
          :class="['dropdown-arrow', { open: isOpen }]"
        />
      </div>
      <div class="dropdown" v-show="isOpen" ref="dropdown">
        <div class="dropdown-content">
          <div class="option" @click.stop>
            <input
              type="checkbox"
              :checked="isAllSelected"
              @mousedown.stop
              @change="toggleSelectAll"
              class="checkbox"
            />
            <span class="option-text">{{ $t('allUsers') }}</span>
          </div>

          <div v-for="user in filteredUsers" :key="user.id" class="option" @click.stop>
            <input
              type="checkbox"
              :checked="selectedUsers.includes(user.id)"
              @change="toggleUser(user)"
              class="checkbox"
              @mousedown.stop
            />
            <div class="user-details-left">
              <div class="user-name">
                {{ user.firstName }} {{ user.lastName
                }}<span style="color: #9ca3af; font-weight: 300"
                  >- {{ user.username }}</span
                >
              </div>
              <div class="user-details">{{ user.email }}</div>
            </div>
            <div class="user-phone">{{ user.mobileNumber }}</div>
          </div>
        </div>

        <div class="dropdown-footer">
          <button class="btn-clear" @click.stop="clearSelection">
            {{ $t('clear') }}
          </button>
          <button class="btn-apply" @click.stop="applySelection">
            {{ $t('apply') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'

export default {
  name: 'UserSelect',
  props: {
    placeholder: {
      type: String,
      default: 'Select Users',
    },
    users: {
      type: Array,
      default: () => [],
    },
  },
  emits: ['selection-changed'],
  setup(props, { emit }) {
    const isOpen = ref(false)
    const searchQuery = ref('')
    const selectedUsers = ref([]) // Pre-selected users as shown in image
    const filteredUsers = ref([...props.users])
    const selectWrapper = ref(null)
    const dropdown = ref(null)

    const isAllSelected = computed(() => {
      return selectedUsers.value.length === props.users.length
    })

    const toggleDropdown = () => {
      isOpen.value = !isOpen.value
    }

    const openDropdown = () => {
      isOpen.value = true
    }

    const closeDropdown = () => {
      isOpen.value = false
      searchQuery.value = ''
      filteredUsers.value = [...props.users]
    }

    const filterUsers = () => {
      const query = searchQuery.value.toLowerCase()
      filteredUsers.value = props.users.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.username.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
      )
    }

    const toggleUser = (user) => {

      const index = selectedUsers.value.indexOf(user.id)
      if (index > -1) {
        selectedUsers.value.splice(index, 1)
      } else {
        selectedUsers.value.push(user.id)
      }
    }

    const toggleSelectAll = () => {
      if (isAllSelected.value) {
        selectedUsers.value = []
      } else {
        selectedUsers.value = props.users.map((user) => user.id)
      }
    }

    const clearSelection = () => {
      selectedUsers.value = []
    }

    const applySelection = () => {
      const selectedUserDetails = props.users.filter((user) =>
        selectedUsers.value.includes(user.id)
      )
      emit('selection-changed', selectedUserDetails)
      closeDropdown()
    }

    const handleClickOutside = (event) => {
      if (selectWrapper.value && !selectWrapper.value.contains(event.target)) {
        closeDropdown()
      }
    }

    onMounted(async () => {
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      isOpen,
      searchQuery,
      selectedUsers,
      filteredUsers,
      selectWrapper,
      dropdown,
      isAllSelected,
      toggleDropdown,
      openDropdown,
      closeDropdown,
      filterUsers,
      toggleUser,
      toggleSelectAll,
      clearSelection,
      applySelection,
    }
  },
}
</script>

<style scoped>
.select-container {
  width: 100%;
  max-width: 25rem;
  position: relative;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.select-wrapper {
  position: relative;
  cursor: pointer;
}

.select-input {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border: 0.0625rem solid #d1d5db;
  border-radius: 0.375rem;
  background: white;
  min-height: 2.5rem;
  transition: border-color 0.2s;
}

.select-input:hover {
  border-color: #9ca3af;
}

.select-input:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 0.0625rem #3b82f6;
}

.search-icon {
  width: 1rem;
  height: 1rem;
  margin-right: 0.5rem;
  color: #6b7280;
  flex-shrink: 0;
}

.input-field {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.875rem;
  color: #374151;
  background: transparent;
}

.input-field::placeholder {
  color: #9ca3af;
}

.dropdown-arrow {
  width: 1rem;
  height: 1rem;
  margin-left: 0.5rem;
  color: #6b7280;
  transition: transform 0.2s;
  flex-shrink: 0;
}

.dropdown-arrow.open {
  transform: rotate(180deg);
}

.dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 0.0625rem solid #d1d5db;
  border-radius: 0.5rem;
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.15); /* 4px 12px */
  z-index: 1000;
  margin-top: 0.25rem;
  max-height: 17.5rem;

  display: flex;
  flex-direction: column;
}

.dropdown-content {
  flex: 1;
  overflow-y: auto;
}

.option {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem 1rem;
  cursor: pointer;
  border-bottom: 0.0625rem solid #f3f4f6;
  transition: background-color 0.2s;
}

.option:last-child {
  border-bottom: none;
}

.option:hover {
  background-color: #f8fafc;
}

.checkbox {
  width: 1.125rem;
  height: 1.125rem;
  margin-right: 0.75rem;
  margin-top: 0.0625rem;
  accent-color: #006c93;
  cursor: pointer;
}

.option-text {
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 400;
  line-height: 1.4;
}

.user-details-left {
  flex: 1;
}

.user-name {
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 400;
  margin-bottom: 0.25rem;
  line-height: 1.2;
}

.user-details {
  font-size: 0.75rem;
  color: #6b7280;
  line-height: 1.2;
}

.user-phone {
  font-size: 0.75rem;
  color: #6b7280;
  margin-left: 1rem;
  white-space: nowrap;
  align-self: flex-start;
  margin-top: 0.0625rem;
}

.dropdown-footer {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  border-top: 0.0625rem solid #e5e7eb;
  background: #fafafa;
}

.btn-clear {
  background: none;
  border: 0.0625rem solid #006c93;
  color: #006c93;
  font-size: 0.8125rem;
  cursor: pointer;
  padding: 0.375rem 0.75rem;
  border-radius: 0.25rem;
  transition: all 0.2s;
  font-weight: 400;
}

.btn-clear:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.btn-apply {
  background: #006c93;
  color: white;
  border: none;
  padding: 0.375rem 1rem;
  border-radius: 0.25rem;
  font-size: 0.8125rem;
  cursor: pointer;
  transition: background-color 0.2s;
  font-weight: 500;
}

.btn-apply:hover,
.btn-apply:active {
  background: #006c93;
}

.search-icon {
  width: 1.18rem;
  height: 1.18rem;
}

.dropdown-arrow {
  width: 1.5rem;
  height: 1.5rem;
}
</style>
