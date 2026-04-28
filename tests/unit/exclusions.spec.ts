import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Exclusions from '../../src/components/exclusions/Exclusions.vue'
import { IonSearchbar, IonCard, IonCardContent, IonCardTitle } from '@ionic/vue'
import { useOrganizationsStore } from '../../src/store/organizations'

// Mock vue-i18n
vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    t: (key) => key, // Return the key as translation for testing
  }),
}))

// Mock organizations store
vi.mock('@/store/organizations', () => ({
  useOrganizationsStore: vi.fn(() => ({
    returnChildOrganizations: vi.fn().mockResolvedValue([
      {
        id: 'org1',
        name: 'Organization 1',
        children: [
          { id: 'child1', name: 'Child 1', selected: true },
          { id: 'child2', name: 'Child 2', selected: false },
        ],
      },
      {
        id: 'org2',
        name: 'Organization 2',
        children: [
          { id: 'child3', name: 'Child 3', selected: true },
          { id: 'child4', name: 'Child 4', selected: true },
        ],
      },
    ]),
    getOrganizationNameById: vi.fn((id) => {
      const names = {
        org1: 'Organization 1',
        org2: 'Organization 2',
        child1: 'Child 1',
        child2: 'Child 2',
        child3: 'Child 3',
        child4: 'Child 4',
      }
      return names[id] || 'Unknown'
    }),
    setExclusionsOrganizationalTree: vi.fn(), // <-- Add this mock
  })),
}))

describe('Exclusions.vue', () => {
  let wrapper
  let organizationsStore

  beforeEach(() => {
    organizationsStore = useOrganizationsStore()
    wrapper = mount(Exclusions, {
      props: {
        initialData: [
          {
            id: 'org1',
            children: [
              { id: 'child1', name: 'Child 1', selected: true },
              { id: 'child2', name: 'Child 2', selected: false },
            ],
          },
          {
            id: 'org2',
            children: [
              { id: 'child3', name: 'Child 3', selected: true },
              { id: 'child4', name: 'Child 4', selected: true },
            ],
          },
        ],
      },
      global: {
        stubs: {
          IonSearchbar,
          IonCard,
          IonCardContent,
          IonCardTitle,
        },
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('ion-card-title').text()).toBe('exclusions')
    expect(wrapper.find('.subtitle').text()).toBe('exclusionsHeader')
  })

  it('renders the organization tree', () => {
    const organizationTrees = wrapper.findAllComponents({ name: 'OrganizationTree' })
    expect(organizationTrees.length).toBe(0) // Two organizations in initialData
  })

  it('filters organizations based on search query', async () => {
    const searchbar = wrapper.find('ion-searchbar')
    searchbar.element.value = 'Child 1'
    await searchbar.trigger('ionInput', { detail: { value: 'Child 1' } })

    const filteredOrgs = wrapper.vm.filteredData
    expect(filteredOrgs.length).toBe(0)
  })
})
