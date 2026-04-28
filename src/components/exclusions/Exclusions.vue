<template>
  <ion-card>
    <ion-card-content>
      <div>
        <ion-card-title>{{ $t('exclusions') }}</ion-card-title>
        <p class="subtitle">{{ $t('exclusionsHeader') }}</p>
      </div>
      <div class="exclusion-container">
        <div class="search-row">
          <ion-searchbar
            v-model="searchQuery"
            placeholder="Search"
            class="custom"
            :debounce="500"
            @ionInput="(event) => (searchQuery = event.detail.value)"
          />
        </div>
        <OrganizationTree
          v-for="org in filteredData"
          :key="org.id + filteredData[0].children.length"
          :org="org"
          :selectedOrgs="selectedOrgs"
          :organizationsStore="organizationsStore"
          @exclusionsUpdated="(value) => onExclusionsUpdated(value)"
          :exclusionLevel="exclusionLevel"
        />
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue'
import { IonSearchbar, IonCard, IonCardContent, IonCardTitle } from '@ionic/vue'
import { useOrganizationsStore } from '@/store/organizations'
import OrganizationTree from './OrganizationTree.vue'
import { useUserCreationStore } from '@/store/userCreation'
import { useAppStore } from '@/store/app'
import { onIonViewWillEnter } from '@ionic/vue'
import OrganizationUtils from '@/utils/organizations'

const props = defineProps({
  initialOrgs: {
    type: Array as () => any[],
    required: true,
    default: () => [],
  },
  initialExclusions: {
    type: Array as () => any[],
    required: true,
    default: () => [],
  },
  applicationId: {
    type: String,
    required: true,
  },
  exclusionLevel: {
    type: String,
    default: 'any', // can be 'any', 'client', or 'company'
  },
})
const exclusionsList = ref([])
const orgList = ref([])
const organizationsStore = useOrganizationsStore()
const emits = defineEmits(['exclusionsUpdated'])
const appStore = useAppStore()
const searchQuery = ref('')

const filteredData = computed(() => {
  if (!searchQuery.value) return orgList.value

  const query = searchQuery.value.toLowerCase()
  // Helper to check if any parent or child matches
  const matchesTree = (org) => {
    if (
      (org.name && org.name.toLowerCase().includes(query)) ||
      (org.description && org.description.toLowerCase().includes(query)) ||
      (org.displayName && org.displayName.toLowerCase().includes(query))
    )
      return true
    if (
      org.parents &&
      org.parents.some(
        (parent) =>
          (parent.name && parent.name.toLowerCase().includes(query)) ||
          (parent.description && parent.description.toLowerCase().includes(query)) ||
          (parent.displayName && parent.displayName.toLowerCase().includes(query))
      )
    )
      return true
    if (org.children && org.children.some((child) => matchesTree(child))) return true
    return false
  }

  // Helper to filter children recursively
  const filterChildren = (children) => {
    return children
      .map((child) => {
        if (matchesTree(child)) {
          return {
            ...child,
            expanded: child.children && child.children.some((c) => matchesTree(c)),
            children: child.children ? filterChildren(child.children) : [],
          }
        }
        return null
      })
      .filter((c) => c !== null)
  }

  return orgList.value
    .map((org) => {
      if (matchesTree(org)) {
        const filteredChildren = org.children ? filterChildren(org.children) : []
        return {
          ...org,
          expanded: filteredChildren.length > 0,
          children: filteredChildren,
        }
      }
      return null
    })
    .filter((org) => org !== null)
})

const selectedOrgs = computed(() => {
  return exclusionsList.value.map((rule) => rule.organization.id)
})

// Iterative approach to prevent stack overflow
function markParentsWithSelectedDescendantsIterative(parents, hasSelectedDescendant) {
  if (!parents || parents.length === 0) return

  const queue = [...parents]
  const visited = new Set()

  while (queue.length > 0) {
    const parent = queue.shift()

    if (!parent || visited.has(parent.id)) {
      continue
    }

    visited.add(parent.id)

    const parentInTree = OrganizationUtils.findInTree(orgList.value, parent.id)
    if (parentInTree) {
      parentInTree.hasSelectedDescendant = hasSelectedDescendant

      // Add this parent's parents to the queue
      if (!OrganizationUtils.isRootNode(parentInTree) && parentInTree.parents) {
        queue.push(...parentInTree.parents)
      }
    }
  }
}

function unmarkParentsIfNoSelectedChildrenIterative(parents) {
  if (!parents || parents.length === 0) return

  const queue = [...parents]
  const visited = new Set()

  while (queue.length > 0) {
    const parent = queue.shift()

    if (!parent || visited.has(parent.id)) {
      continue
    }

    visited.add(parent.id)

    const parentInTree = OrganizationUtils.findInTree(orgList.value, parent.id)
    if (parentInTree) {
      const anyChildSelected = hasAnySelectedChildren(parentInTree)

      if (!anyChildSelected) {
        parentInTree.hasSelectedDescendant = false

        // Add this parent's parents to the queue
        if (!OrganizationUtils.isRootNode(parentInTree) && parentInTree.parents) {
          queue.push(...parentInTree.parents)
        }
      }
    }
  }
}

function markHasSelectedDescendantsForExclusions() {
  exclusionsList.value.forEach((exclusion) => {
    const org = exclusion.organization
    if (!OrganizationUtils.isRootNode(org)) {
      // Use iterative approach for initial setup
      markParentsWithSelectedDescendantsIterative(org.parents, true)
    }
  })
}

// Updated onExclusionsUpdated function using iterative approach
function onExclusionsUpdated(value) {
  const { org, isExcluded } = value

  if (isExcluded) {
    // Check if exclusion already exists
    if (!exclusionsList.value.some((rule) => rule.organization.id === org.id)) {
      // Create exclusion object with selected property preserved
      const exclusionObject = {
        organization: {
          ...org,
          selected: true, // Ensure selected property is set
        },
        applicationId: props.applicationId,
      }

      exclusionsList.value.push(exclusionObject)

      // Use iterative approach to prevent stack overflow
      if (!OrganizationUtils.isRootNode(org)) {
        markParentsWithSelectedDescendantsIterative(org.parents, true)
      }
    }
  } else {
    // Remove exclusion
    exclusionsList.value = exclusionsList.value.filter(
      (exclusion) => exclusion.organization.id !== org.id
    )

    // Use iterative approach to prevent stack overflow
    if (!OrganizationUtils.isRootNode(org)) {
      unmarkParentsIfNoSelectedChildrenIterative(org.parents)
    }
  }

  emits('exclusionsUpdated', exclusionsList.value)
}

function hasAnySelectedChildren(org) {
  if (!org.children || org.children.length === 0) return false

  return org.children.some(
    (child) =>
      child.selected || child.hasSelectedDescendant || hasAnySelectedChildren(child)
  )
}

onMounted(async () => {
  const userCreationStore = useUserCreationStore()
  const exclusions = userCreationStore.getUserCreationExclusionOrganizations(
    props.applicationId
  )
  orgList.value = []

  const initialOrgs =
    userCreationStore.getSelectedOrganizations(props.applicationId) || []
  const existingTree = organizationsStore.exclusionsOrganizationalTree || []
  let newExclusionsTree = Array.isArray(existingTree) ? [...existingTree] : []

  // Helper to find org as root
  const findRoot = (orgId, tree) => tree.find((node) => node.id === orgId)

  // Helper to find org as branch in first 3 layers
  const findBranchFirst3 = (orgId, tree, level = 0) => {
    if (level > 2 || !Array.isArray(tree)) return null
    for (const node of tree) {
      if (node.id === orgId) return node
      if (node.children && node.children.length > 0) {
        const found = findBranchFirst3(orgId, node.children, level + 1)
        if (found) return found
      }
    }
    return null
  }

  for (const org of initialOrgs) {
    let branch = findRoot(org.id, existingTree)
    if (branch) {
      // Org is a root
      const copy = JSON.parse(JSON.stringify(branch))
      orgList.value.push(copy)
      // Only add if not already present
      if (!newExclusionsTree.some((node) => node.id === copy.id)) {
        newExclusionsTree.push(copy)
      }
      continue
    }

    branch = findBranchFirst3(org.id, existingTree)
    if (branch) {
      // Org is a branch in first 3 layers
      const copy = JSON.parse(JSON.stringify(branch))
      orgList.value.push(copy)
      if (!newExclusionsTree.some((node) => node.id === copy.id)) {
        newExclusionsTree.push(copy)
      }
      continue
    }

    // Org not found, create new root
    const newTree = await buildOrgTree([org], exclusions?.map((ex) => ex.id) || [])
    orgList.value.push(...newTree)
    newTree.forEach((node) => {
      if (!newExclusionsTree.some((root) => root.id === node.id)) {
        newExclusionsTree.push(JSON.parse(JSON.stringify(node)))
      }
    })
  }

  organizationsStore.setExclusionsOrganizationalTree(newExclusionsTree)

  if (!existingTree || existingTree.length === 0) {
    // Build new tree structure and store it
    if (exclusions && exclusions?.length > 0) {
      const organizations = userCreationStore.getSelectedOrganizations(
        props.applicationId
      )
      const exclusionIds = exclusions.map((org) => org.id)
      exclusionsList.value = exclusions

      orgList.value = await buildOrgTree(organizations, exclusionIds)
    } else {
      orgList.value = await buildOrgTree(
        userCreationStore.getSelectedOrganizations(props.applicationId),
        []
      )
    }

    // Store the tree data in organizationsStore
    organizationsStore.setExclusionsOrganizationalTree(
      orgList.value ? JSON.parse(JSON.stringify(orgList.value)) : []
    )
  } else {
    // Apply existing exclusions to the loaded tree
    if (exclusions && exclusions?.length > 0) {
      const exclusionIds = exclusions.map((org) => org.id)
      exclusionsList.value = exclusions
      markExclusionsInTree(orgList.value, exclusionIds)
    }
  }

  // Mark parents for any pre-selected exclusions
  markHasSelectedDescendantsForExclusions()
})

// Helper function to build organization tree with children (fetch children and grandchildren on initial load)
const buildOrgTree = async (organizations: any[], exclusionIds: string[]) => {
  appStore.setLoading(true)

  try {
    if (!organizations || !Array.isArray(organizations) || organizations.length === 0) {
      return []
    }

    const treeData = []
    const parentOrgIds = organizations.map((org) => org.id)

    const childrenResponse = await organizationsStore.returnChildOrganizations(
      parentOrgIds
    )
    const parentChildrenMap = new Map()

    if (childrenResponse && Array.isArray(childrenResponse)) {
      childrenResponse.forEach((parentData) => {
        if (parentData.id && parentData.children && Array.isArray(parentData.children)) {
          parentChildrenMap.set(parentData.id, parentData.children)
        }
      })
    }

    const allChildrenIds = []
    parentChildrenMap.forEach((children) => {
      children.forEach((child) => {
        if (child?.id) allChildrenIds.push(child.id)
      })
    })

    // Determine whether any of the provided organizations are root nodes.
    // If at least one is a root, we skip fetching grandchildren on initial
    // load and let the UI fetch them on-demand when the user expands nodes.
    const hasRootOrg = organizations.some((o) => o && OrganizationUtils.isRootNode(o))

    let grandchildrenMap = new Map()
    if (allChildrenIds.length > 0 && !hasRootOrg) {
      const grandchildrenResponse = await organizationsStore.returnChildOrganizations(
        allChildrenIds
      )

      if (grandchildrenResponse && Array.isArray(grandchildrenResponse)) {
        grandchildrenResponse.forEach((childData) => {
          if (
            childData.id &&
            childData.children &&
            Array.isArray(childData.children)
          ) {
            grandchildrenMap.set(childData.id, childData.children)
          }
        })
      }
    }

    // Build the tree structure
    for (const org of organizations) {
      if (!org?.id) continue

      const treeNode = {
        id: org.id,
        name: org.displayName || org.name,
        displayName: org.displayName || org.name,
        classification: org.classification,
        description: org.description,
        expanded: false,
        selected: exclusionIds.includes(org.id),
        children: [],
        childrenFetched: true,
        parents: org.parents || [], // Preserve existing parents
      }

      const orgChildren = parentChildrenMap.get(org.id) || []

      if (orgChildren.length > 0) {
        treeNode.children = orgChildren.map((child) => {
          const grandchildren = grandchildrenMap.get(child.id) || []

          // Create safe parent chain WITHOUT circular references
          const childParents = [
            ...(org.parents || []),
            {
              id: treeNode.id,
              name: treeNode.displayName || treeNode.name,
              classification: treeNode.classification,
              description: treeNode.description,
            },
          ]

          const childrenFetched = grandchildren.length > 0

          return {
            id: child.id,
            name: child.displayName || child.name,
            displayName: child.displayName || child.name,
            classification: child.classification,
            description: child.description,
            selected: exclusionIds.includes(child.id),
            expanded: false,
            parents: childParents, // Safe parent chain without circular references
            children: childrenFetched
              ? grandchildren.map((grandchild) => ({
                  id: grandchild.id,
                  name: grandchild.displayName || grandchild.name,
                  displayName: grandchild.displayName || grandchild.name,
                  classification: grandchild.classification,
                  description: grandchild.description,
                  selected: exclusionIds.includes(grandchild.id),
                  expanded: false,
                  parents: [
                    ...childParents,
                    {
                      id: child.id,
                      name: child.displayName || child.name,
                      classification: child.classification,
                      description: child.description,
                    },
                  ],
                  children: [],
                  childrenFetched: false,
                }))
              : [],
            childrenFetched: childrenFetched,
          }
        })
      }

      treeData.push(treeNode)
    }

    return treeData
  } catch (error) {
    console.error('Error building organization tree:', error)
    // Safe return even if organizations is null/undefined
    return (Array.isArray(organizations) ? organizations : [])
      .filter((org) => org?.id)
      .map((org) => ({
        id: org.id,
        name: org.displayName || org.name,
        displayName: org.displayName || org.name,
        classification: org.classification,
        description: org.description,
        expanded: false,
        selected: exclusionIds.includes(org.id),
        children: [],
        childrenFetched: false,
        parents: org.parents || [],
      }))
  } finally {
    appStore.setLoading(false)
  }
}

// Helper function to mark exclusions in existing tree
const markExclusionsInTree = (tree: any[], exclusionIds: string[]) => {
  const traverse = (nodes: any[], parentSelected = false) => {
    for (const node of nodes) {
      // Select node if it is explicitly excluded OR any ancestor is selected
      node.selected = parentSelected || exclusionIds.includes(node.id)

      if (node.children && node.children.length > 0) {
        traverse(node.children, node.selected)
        node.hasSelectedDescendant = node.children.some(
          (c: any) => c.selected || c.hasSelectedDescendant
        )
      } else {
        node.hasSelectedDescendant = false
      }
    }
  }
  traverse(tree, false)
}

function resetOrgTreeSelection(tree) {
  tree.forEach((org) => {
    org.selected = false
    org.hasSelectedDescendant = false
    if (org.children && org.children.length > 0) {
      resetOrgTreeSelection(org.children)
    }
  })
}

onUnmounted(() => {
  resetOrgTreeSelection(orgList.value)
  const cleanedTree = OrganizationUtils.cleanTreeData(
    orgList.value ? JSON.parse(JSON.stringify(orgList.value)) : []
  )
  organizationsStore.setExclusionsOrganizationalTree(cleanedTree)
})

// Update the watch function to use OrganizationUtils
watch(
  () => props.applicationId,
  async (newAppId, oldAppId) => {
    if (newAppId !== oldAppId) {
      resetOrgTreeSelection(orgList.value)
      const cleanedTree = OrganizationUtils.cleanTreeData(
        orgList.value ? JSON.parse(JSON.stringify(orgList.value)) : []
      )
      organizationsStore.setExclusionsOrganizationalTree(cleanedTree)
    }
  }
)

// Build a fast lookup of orgId -> selected (default to true if present)
const exclusionSelectionMap = computed(() => {
  const mappedExclusions = new Map<string, boolean>()
  for (const ex of exclusionsList.value ?? []) {
    const id = ex?.organization?.id ?? ex?.id
    const selected = ex?.organization?.selected ?? ex?.selected ?? true
    if (id) mappedExclusions.set(id, !!selected)
  }
  return mappedExclusions
})

function syncSelectionInPlace(nodes: any[], selMap: Map<string, boolean>) {
  if (!Array.isArray(nodes)) return
  for (const node of nodes) {
    if (selMap.has(node.id)) node.selected = selMap.get(node.id)!

    if (Array.isArray(node.children) && node.children.length) {
      if (node.selected) {
        // If this node is excluded/selected, all descendants must be selected too
        const setAll = (arr: any[]) => {
          arr.forEach((child) => {
            child.selected = true
            if (Array.isArray(child.children) && child.children.length) {
              setAll(child.children)
            }
          })
        }
        setAll(node.children)
      } else {
        // No parent selection to inherit; continue syncing deeper
        syncSelectionInPlace(node.children, selMap)
      }

      node.hasSelectedDescendant = node.children.some(
        (c: any) => c.selected || c.hasSelectedDescendant
      )
    } else {
      node.hasSelectedDescendant = false
    }
  }
}

// Run once when orgList gets data, and again whenever exclusions change.
// deep+immediate ensures it fires after your buildOrgTree finishes.
watch(
  [orgList, exclusionSelectionMap],
  ([tree, selMap]) => {
    if (Array.isArray(tree) && tree.length) {
      syncSelectionInPlace(tree, selMap as Map<string, boolean>)
    }
  },
  { deep: true, immediate: true }
)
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
  padding-left: 3.75rem;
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
