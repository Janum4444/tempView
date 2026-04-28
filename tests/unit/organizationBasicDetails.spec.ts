import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import OrganizationBasicDetails from '../../src/components/cards/organizationDetail/OrganizationBasicDetails.vue'

import { useOrganizationsStore } from '../../src/store/organizations'
import { IonCard, IonCardHeader, IonCardContent } from '@ionic/vue'

describe('OrganizationBasicDetails.vue', () => {
  let wrapper: any
  let organizationsStore: any

  const mockOrganization = {
    id: '1',
    name: 'Org1',
    displayName: 'Org1',
    description: 'Org 1 Description',
    classification: 'virtualTenant',
    resourceId: '12345',
    active: 'true',
    metadata: { payrollClientId: '12345', additionalInfo: 'Some Info' },
  }

  const mockT = (key: string) => {
    const translations: Record<string, string> = {
      displayName: 'Display Name',
      classification: 'Classification',
      payrollClientId: 'Payroll Client ID',
      resourceId: 'Resource ID',
      active: 'Active',
      description: 'Description',
      details: 'Details',
      additionalInfo: 'Additional Info',
    }
    return translations[key] || key
  }

  beforeEach(() => {
    // Set up Pinia testing environment
    const pinia = createTestingPinia({ createSpy: vi.fn })
    organizationsStore = useOrganizationsStore()

    // Mock store data
    organizationsStore.currentOrganization = mockOrganization

    // Mount component with mocked Pinia and Ionic Vue components
    wrapper = mount(OrganizationBasicDetails, {
      global: {
        plugins: [pinia],
        components: {
          IonCard,
          IonCardHeader,
          IonCardContent,
        },
        mocks: {
          $t: mockT, // Mock the $t function
        },
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'IonCard' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'IonCardHeader' }).exists()).toBe(true)
    expect(wrapper.findComponent({ name: 'IonCardContent' }).exists()).toBe(true)
  })

  it('displays the correct title', () => {
    const title = wrapper.find('ion-card-title')
    expect(title.exists()).toBe(true)
    expect(title.text()).toBe('Details')
  })

  it('renders organization details from the store', () => {
    const displayName = wrapper.find('ion-item:nth-of-type(1) ion-label p')
    expect(displayName.exists()).toBe(true)
    expect(displayName.text()).toBe(mockOrganization.displayName)

    const classification = wrapper.find('ion-item:nth-of-type(2) ion-label p')
    expect(classification.exists()).toBe(true)
    expect(classification.text()).toBe(mockOrganization.classification)

    const description = wrapper.find('ion-item:nth-of-type(3) ion-label p')
    expect(description.exists()).toBe(true)
    expect(description.text()).toBe(mockOrganization.description)

    const resourceId = wrapper.find('ion-item:nth-of-type(4) ion-label p')
    expect(resourceId.exists()).toBe(true)
    expect(resourceId.text()).toBe(mockOrganization.resourceId)

    const active = wrapper.find('ion-item:last-of-type ion-label p')
    expect(active.exists()).toBe(true)
    expect(active.text()).toBe(mockOrganization.active)
  })

  it('renders metadata fields dynamically', () => {
    const metadataItems = wrapper.findAll('ion-item')
    const metadataKeys = Object.keys(mockOrganization.metadata)

    metadataKeys.forEach((key, index) => {
      const metadataLabel = metadataItems[index + 4].find('ion-label h3') // Metadata starts after resourceId
      const metadataValue = metadataItems[index + 4].find('ion-label p')

      expect(metadataLabel.text()).toBe(mockT(key) + ':')
      expect(metadataValue.text()).toBe(mockOrganization.metadata[key])
    })
  })

  it('does not render resourceId if it is missing', async () => {
    const noResourceOrganization = {
      id: '1',
      name: 'Org1',
      displayName: 'Org1',
      description: 'Org 1 Description',
      classification: 'virtualTenant',
      active: 'true',
      metadata: { payrollClientId: '12345', additionalInfo: 'Some Info' },
    }
    organizationsStore.$patch({
      currentOrganization: noResourceOrganization,
    })
    await wrapper.vm.$nextTick()

    const resourceIdLabel = wrapper.find('resource')
    expect(resourceIdLabel.exists()).toBe(false)
  })
})
