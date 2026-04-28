import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import AdditionalInformation from '../../../src/components/modals/user/AdditionalInformation.vue'

const virtualTenantOrganizations = [
  { virtualTenantId: 'vt1', id: 'org1', displayName: 'Org 1' },
  { virtualTenantId: 'vt2', id: 'org2', displayName: 'Org 2' },
]
const userData = [
  {
    key: 'attr1',
    id: 'attr1_vt1',
    virtualTenantId: 'vt1',
    valueType: 'boolean',
    value: true,
    allowedValues: [true, false],
  },
  {
    key: 'attr1',
    id: 'attr1_vt2',
    virtualTenantId: 'vt2',
    valueType: 'boolean',
    value: true,
    allowedValues: [true, false],
  },
  {
    key: 'attr2',
    id: 'attr2_vt1',
    virtualTenantId: 'vt1',
    valueType: 'enum',
    value: 'A',
    allowedValues: ['A', 'B'],
  },
  {
    key: 'attr2',
    id: 'attr2_vt2',
    virtualTenantId: 'vt2',
    valueType: 'enum',
    value: 'A',
    allowedValues: ['A', 'B'],
  },
]

vi.mock('@/store/userCreation', () => ({
  useUserCreationStore: () => ({
    getOrganizationsSortedByVirtualTenantIds: vi.fn(() => virtualTenantOrganizations),
    getInProgressApplicationById: vi.fn(() => ({
      organizations: virtualTenantOrganizations,
    })),
    getApplicationMetaDataById: vi.fn(() => userData),
  }),
}))
vi.mock('@/store/applications', () => ({
  useApplicationStore: () => ({
    applicationIsClassic: vi.fn(() => true),
    fetchApplicationMetaData: vi.fn(() => Promise.resolve({ attributes: userData })),
    getIsApplicationEvolution: vi.fn(() => false),
  }),
}))
vi.mock('@/store/app', () => ({
  useAppStore: () => ({
    setLoading: vi.fn(),
  }),
}))

describe('AdditionalInformation.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(AdditionalInformation, {
      props: {
        application: 'app1',
        existingData: {},
      },
    })
  })

  it('renders organization sections', async () => {
    expect(virtualTenantOrganizations.length).toBe(2)
    expect(wrapper.props('application')).toBe('app1')
    expect(wrapper.findAll('h1').length).toBe(0)
    // Update the ref directly
    wrapper.vm.oneSetupForAllVT = false
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('h1').length).toBe(2)
    expect(wrapper.text()).toContain('Org 1')
    expect(wrapper.text()).toContain('Org 2')
  })

  it('hides oneSetupForAllVT checkbox if hideOneSetupForAllVT is true', async () => {
    wrapper.vm.hideOneSetupForAllVT = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('ion-checkbox[labelPlacement="end"]').exists()).toBe(false)
  })

  it('renders ion-list and ion-item for userData', () => {
    expect(wrapper.findAll('ion-list').length).toBeGreaterThan(0)
    expect(wrapper.findAll('ion-item').length).toBeGreaterThan(0)
  })

  it('renders checkboxes and select for attributes', () => {
    expect(wrapper.findAll('ion-checkbox').length).toBeGreaterThan(0)
    expect(wrapper.findAll('select').length).toBeGreaterThan(0)
  })

  it('emits updateAdditionalInfo when checkbox is changed', async () => {
    const checkbox = wrapper.find('ion-checkbox')
    await checkbox.trigger('ionChange')
    expect(wrapper.emitted('updateAdditionalInfo')).toBeTruthy()
  })
})
