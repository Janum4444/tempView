<template>
  <LegacyRolesTable
    v-if="isClassicApp"
    :application-id="applicationId"
    :organizations="organizations"
    :groups="groups"
    :is-evolution="isEvolution"
    @role-change="(value) => emits('roleChange', value)"
  />
  <ModernRolesTable
    v-else
    :application-id="applicationId"
    :organizations="organizations"
    :groups="groups"
    :is-evolution="isEvolution"
    @role-change="(value) => emits('roleChange', value)"
  />
</template>

<script setup lang="ts">
import LegacyRolesTable from '@/components/tables/LegacyRolesTable.vue'
import ModernRolesTable from '@/components/tables/ModernRolesTable.vue'
import { useApplicationStore } from '@/store/applications'
import { computed } from 'vue'

const props = defineProps({
  applicationId: {
    type: String,
    required: true,
  },
  organizations: {
    type: Array as () => any[],
    default: () => [],
  },
  groups: {
    type: Array as () => any[],
    default: () => [],
  },
  isEvolution: {
    type: Boolean,
    default: false,
  },
})

const emits = defineEmits(['roleChange'])

const applicationStore = useApplicationStore()

const isClassicApp = computed(() =>
  applicationStore.applicationIsClassic(props.applicationId)
)
</script>
