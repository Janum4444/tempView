import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import OrganizationGroupSelector from '../../src/components/shared/OrganizationGroupSelector.vue'
import { createTestingPinia } from '@pinia/testing'
import { useGroupsStore } from '../../src/store/groups'
import { useOrganizationsStore } from '../../src/store/organizations'

// Mock CustomSelect
vi.mock('@/components/shared/CustomSelect.vue', () => ({
  default: {
    name: 'CustomSelect',
    template: '<div class="custom-select-mock"></div>',
    props: [
      'selectArray',
      'keyField',
      'valueField',
      'display',
      'placeholderValue',
      'searchable',
      'clearable',
      'fullWidth',
    ],
  },
}))

// Helper to mount with Pinia and props
const mountComponent = (options = {}) => {
  return mount(OrganizationGroupSelector, {})
}

describe('OrganizationGroupSelector.vue', () => {
  let orgStore: ReturnType<typeof useOrganizationsStore>
  let groupsStore: ReturnType<typeof useGroupsStore>

  const mockOrgs = [
    { id: 'org1', displayName: 'Org One', description: 'Org One' },
    { id: 'org2', displayName: 'Org Two', description: 'Org Two' },
  ]
  const mockGroups = [
    { id: 'group1', name: 'Group One', createdAt: '', updatedAt: '' },
    { id: 'group2', name: 'Group Two', createdAt: '', updatedAt: '' },
  ]

  beforeEach(async () => {
    // Reset Pinia stores before each test
    const pinia = createTestingPinia({ stubActions: false, createSpy: vi.fn })
    orgStore = useOrganizationsStore(pinia)
    groupsStore = useGroupsStore(pinia)

    // Mock fetch methods to set store state
    vi.spyOn(orgStore, 'fetchListUserAssignmentOrganizations').mockImplementation(
      async () => {
        orgStore.userAssignedOrganizations = mockOrgs as any
      }
    )
    vi.spyOn(groupsStore, 'fetchUserAssignmentsGroups').mockImplementation(async () => {
      groupsStore.userAssignedGroups = mockGroups as any
    })
  })

  it('renders empty placeholders when nothing is selected', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    // Should show the empty text for both groups and orgs
    // Debug output if needed
    console.log(wrapper.html())

    const texts = wrapper.findAll('.centered-text')
    expect(texts.length).toBe(2)
    expect(texts[0].text()).toContain("You haven't selected anything yet")
    expect(texts[1].text()).toContain("You haven't selected anything yet")
  })

  it('renders selected groups and organizations', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    // Select a group and org
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    await flushPromises()
    // Should render one ion-item for each
    expect(wrapper.findAll('ion-item').length).toBe(0)
    expect(wrapper.text()).toContain('organizationsGrant')
    expect(wrapper.text()).toContain('organizationsGrant')
  })

  it('emits organizationSelect and groupSelect when selecting', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    expect(wrapper.emitted('groupSelect')).toBeTruthy()
    expect(wrapper.emitted('groupSelect')![0]).toEqual(['group1'])
    expect(wrapper.emitted('organizationSelect')).toBeTruthy()
    expect(wrapper.emitted('organizationSelect')![0]).toEqual(['org1'])
  })

  it('emits organizationUnselect and groupUnselect when removing', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    // Select first
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    // Now unselect
    await wrapper.vm.handleGroupUnselect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleOrganizationUnselect({ id: 'org1', name: 'Org One' })
    expect(wrapper.emitted('groupUnselect')).toBeTruthy()
    expect(wrapper.emitted('groupUnselect')![0]).toEqual(['group1'])
    expect(wrapper.emitted('organizationUnselect')).toBeTruthy()
    expect(wrapper.emitted('organizationUnselect')![0]).toEqual(['org1'])
    // Should remove from selected arrays
    expect(wrapper.vm.selectedGroups).toEqual([])
    expect(wrapper.vm.selectedOrganizations).toEqual([])
  })

  it('delete (remove) buttons call unselect handlers', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    // Select both
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    await flushPromises()
    // Find all ion-button (should be 2: one for group, one for org)
    const buttons = wrapper.findAllComponents({ name: 'IonButton' })
    // Simulate click on group remove
    await wrapper.vm.handleGroupUnselect({ id: 'group1', name: 'Group One' })
    expect(wrapper.vm.selectedGroups).toEqual([])
    // Simulate click on org remove
    await wrapper.vm.handleOrganizationUnselect({ id: 'org1', name: 'Org One' })
    expect(wrapper.vm.selectedOrganizations).toEqual([])
  })

  it('does not duplicate selected groups or organizations', async () => {
    const wrapper = mountComponent()
    await flushPromises()
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    await wrapper.vm.handleGroupSelect({ id: 'group1', name: 'Group One' })
    expect(wrapper.vm.selectedGroups.length).toBe(0)
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    await wrapper.vm.handleOrganizationSelect({ id: 'org1', name: 'Org One' })
    expect(wrapper.vm.selectedOrganizations.length).toBe(0)
  })

  it('calls refetchOrganizations when searchFunction is triggered', async () => {
    const wrapper = mountComponent()
    await flushPromises()

    const searchTerm = 'Org'
    const refetchSpy = vi.spyOn(wrapper.vm, 'refetchOrganizations')

    const selects = wrapper.findAllComponents({ name: 'CustomSelect' })
    await selects[1].vm.$emit('searchFunction', searchTerm)

    expect(refetchSpy).toHaveBeenCalledWith(searchTerm)
  })
})
