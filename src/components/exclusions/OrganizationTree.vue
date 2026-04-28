<template>
  <div class="org-group">
    <div class="org-header">
      <div class="icon-box toggle-icon larger">
        <ion-icon
          :icon="org.expanded ? chevronDownOutline : chevronForwardOutline"
          @click.stop="toggleExpand(org)"
          v-if="canExpand(org)"
        />
      </div>
      <div class="icon-box" :class="getColor(org)" @click.stop="selectOrganization(org)">
        <ion-icon :icon="getIcon(org)" />
      </div>
      <span @click.stop="selectOrganization(org)">
        <span> {{ org.classification }} - </span>
        {{
          org.displayName
            ? org.displayName === org.description || !org.description
              ? org.displayName
              : org.displayName + ': ' + org.description
            : org.name
        }}
      </span>
    </div>
    <div v-if="org.expanded" class="org-children">
      <div
        v-if="appStore.isLoading && OrganizationUtils.isRootNode(org)"
        class="org-children-loading"
      >
        <ion-spinner name="crescent"></ion-spinner>
      </div>
      <div v-else-if="org.children && org.children.length > 0">
        <AsyncOrganizationTree
          v-for="child in visibleChildren"
          :key="child.id"
          :org="child"
          :organizationsStore="organizationsStore"
          :selectedOrgs="selectedOrgs"
          @exclusionsUpdated="handleExclusionsUpdated"
          :exclusionLevel="exclusionLevel"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, defineAsyncComponent, nextTick } from 'vue'
import { useAppStore } from '@/store/app'
import { IonIcon } from '@ionic/vue'
import {
  checkmarkSharp,
  closeSharp,
  chevronDownOutline,
  chevronForwardOutline,
} from 'ionicons/icons'
import { useOrganizationsStore } from '@/store/organizations'
import OrganizationUtils from '@/utils/organizations'

const props = defineProps({
  org: { type: Object, required: true },
  organizationsStore: { type: Object, default: () => useOrganizationsStore() },
  selectedOrgs: { type: Array, default: [] },
  exclusionLevel: { type: String, default: 'none' },
})

const emit = defineEmits(['exclusionsUpdated'])

const PAGE_SIZE = 100
const visibleCount = ref(PAGE_SIZE)
const visibleChildren = ref([])
const appStore = useAppStore()
const organizationsStore = useOrganizationsStore()

function getIcon(org) {
  // Use OrganizationUtils to check if org is a root node
  if (!org.hasSelectedDescendant && organizationsStore.isRootNode(org)) {
    return checkmarkSharp
  }

  return !org.hasSelectedDescendant && (!org.selected || org.selected === false)
    ? checkmarkSharp
    : closeSharp
}

function getColor(org) {
  return !org.selected || org.selected === false
    ? org.hasSelectedDescendant
      ? 'warning'
      : 'primary'
    : 'danger'
}

// Helper function to check if organization should be expandable
function canExpand(org) {
  return (
    org.children &&
    org.children.length > 0 &&
    (!props.exclusionLevel ||
      !OrganizationUtils.hasClassification(org, [props.exclusionLevel]))
  )
}

// Helper function to check if org matches exclusion level
function matchesExclusionLevel(org) {
  return (
    props.exclusionLevel &&
    OrganizationUtils.hasClassification(org, [props.exclusionLevel])
  )
}

// Helper function to build child organization object using OrganizationUtils
function buildChildOrganization(fetchedChild, parentOrg) {
  return {
    id: fetchedChild.id,
    name: fetchedChild.displayName || fetchedChild.name,
    displayName: fetchedChild.displayName || fetchedChild.name,
    classification: fetchedChild.classification,
    description: fetchedChild.description,
    selected: false,
    expanded: false,
    // Use OrganizationUtils to properly build parent chain
    parents: OrganizationUtils.buildParentChain(parentOrg, parentOrg.parents || []),
    children: [],
    childrenFetched: false,
  }
}

async function toggleExpand(org) {
  if (matchesExclusionLevel(org)) {
    return
  }

  org.expanded = !org.expanded
  visibleCount.value = PAGE_SIZE

  if (org.expanded && org.children && org.children.length > 0) {
    // Filter children that need fetching using helper
    const childrenNeedingFetch = org.children.filter(
      (child) => !child.childrenFetched && !matchesExclusionLevel(child)
    )

    if (childrenNeedingFetch.length > 0) {
      appStore.setLoading(true, 'Loading organizations...')
      try {
        const childIds = childrenNeedingFetch.map((child) => child.id)
        const childrenResponse = await props.organizationsStore.returnChildOrganizations(
          childIds
        )

        if (childrenResponse && Array.isArray(childrenResponse)) {
          // Create lookup map
          const childrenMap = new Map()
          childrenResponse.forEach((parentData) => {
            if (parentData.children && Array.isArray(parentData.children)) {
              childrenMap.set(parentData.id, parentData.children)
            }
          })

          // Update children using helper function
          childrenNeedingFetch.forEach((child) => {
            const fetchedChildren = childrenMap.get(child.id) || []
            child.children = fetchedChildren.map((fetchedChild) =>
              buildChildOrganization(fetchedChild, child)
            )
            child.childrenFetched = true
          })

          // Update store: merge this updated node into the existing tree
          try {
            const existingTree =
              props.organizationsStore.exclusionsOrganizationalTree || []
            const clonedTree = JSON.parse(JSON.stringify(existingTree))
            const nodeInTree = OrganizationUtils.findInTree(clonedTree, props.org.id)
            if (nodeInTree) {
              nodeInTree.children = props.org.children
              nodeInTree.childrenFetched = true
            } else {
              // If node not found, append this cleaned node
              clonedTree.push(JSON.parse(JSON.stringify(props.org)))
            }

            const cleaned = OrganizationUtils.cleanTreeData(clonedTree)
            props.organizationsStore.setExclusionsOrganizationalTree(cleaned)
          } catch (err) {
            // Fallback: set the single node if merge fails
            props.organizationsStore.setExclusionsOrganizationalTree(
              OrganizationUtils.cleanTreeData([JSON.parse(JSON.stringify(props.org))])
            )
          }
        }
      } catch (error) {
        console.error('Error fetching children for organizations:', error)
        childrenNeedingFetch.forEach((child) => {
          child.children = []
          child.childrenFetched = true
        })
      } finally {
        appStore.setLoading(false)
      }
    }

    // Use a cloned array to ensure Vue reactivity notices the change
    visibleChildren.value = org.children ? JSON.parse(JSON.stringify(org.children)) : []
    await nextTick()
  }
}

onMounted(async () => {
  if (props.org.children && props.org.children.length > 0) {
    visibleChildren.value = props.org.children
  } else if (!props.org.childrenFetched) {
    const existingTreeData = props.organizationsStore.exclusionsOrganizationalTree || []

    // Use OrganizationUtils to find organization in tree
    const existingOrg = OrganizationUtils.findInTree(existingTreeData, props.org.id)
    if (existingOrg && existingOrg.children && existingOrg.children.length > 0) {
      visibleChildren.value = existingOrg.children
      props.org.children = existingOrg.children
      props.org.childrenFetched = true
    }
  } else {
    visibleChildren.value = props.org.children || []
  }
})

function selectOrganization(org) {
  // Prevent selection of the top-most node (root)
  if (organizationsStore.isRootNode(org)) {
    return
  }
  // Only allow exclusions for organizations matching the current exclusionLevel
  if (
    props.exclusionLevel &&
    !OrganizationUtils.hasClassification(org, [props.exclusionLevel]) &&
    props.exclusionLevel !== 'any'
  ) {
    return
  }

  // Toggle selection for allowed nodes
  org.selected = !org.selected

  // If checked, visually check all children (do not add them to exclusions)
  if (org.children && org.children.length > 0) {
    setChildrenSelectionRecursively(org.children, org.selected)
  }

  // Only emit the actual org that was checked/unchecked
  emit('exclusionsUpdated', { org: org, isExcluded: org.selected })
}

// Helper function for recursive selection (extracted for clarity)
function setChildrenSelectionRecursively(children, selected) {
  children.forEach((child) => {
    child.selected = selected
    if (child.children && child.children.length > 0) {
      setChildrenSelectionRecursively(child.children, selected)
    }
  })
}

function handleExclusionsUpdated(value) {
  emit('exclusionsUpdated', value)
}

onUnmounted(() => {
  // Use OrganizationUtils to clean up and save only the org structure
  const cleanedOrg = props.org
    ? OrganizationUtils.cleanTreeData([JSON.parse(JSON.stringify(props.org))])
    : []
  props.organizationsStore.setExclusionsOrganizationalTree(cleanedOrg)
})

const AsyncOrganizationTree = defineAsyncComponent(() => import('./OrganizationTree.vue'))
</script>

<style scoped>
.exclusion-container {
  display: flex;
  flex-direction: column;
  height: 600px;
  overflow: auto;
}

.org-group {
  border: none;
  border-radius: 0;
  padding: 0.25rem 0.625rem;
  background: transparent;
}

.subtitle {
  font-family: Poppins;
  font-weight: 400;
  font-size: 0.875rem;
  line-height: 1.1875rem;
  letter-spacing: 0rem;
  vertical-align: middle;
  color: #000000;
  padding-bottom: 0.875rem;
}

.org-header {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 0.5rem;
  font-size: 1rem;
  color: #000000cc;
  line-height: 1.5rem;
  font-weight: 400;
}

.org-children {
  padding-left: 1.5rem;
  margin-top: 0.3125rem;
  color: #000000cc;
  line-height: 1.5rem;
  font-weight: 400;
}

.child-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0rem;
  cursor: pointer;
}

.icon-box {
  width: 1.25rem;
  height: 1.25rem;
  border: 0.125rem solid currentColor;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.25rem;
}

.icon-box.large {
  width: 1.75rem;
  height: 1.75rem;
  font-size: 1.25rem;
}

.icon-box.larger {
  width: 2rem;
  height: 2rem;
  font-size: 1.375rem;
}

.primary {
  color: white;
  background: #006c93;
}

.danger {
  color: white;
  background: #e92a32;
}

.warning {
  color: white;
  background: #f5a623;
}

.toggle-icon {
  border-color: transparent;
}

.search-row {
  background-color: #ffffff;
  padding-inline-end: 0.75rem;
  border: 0.0625rem solid #757575;
  border-radius: 0.25rem;
  width: 50%;
  margin: 0.5rem;
  color: #757575;
}
</style>
