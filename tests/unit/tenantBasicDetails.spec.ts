import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import TenantBasicDetails from '../../src/components/cards/tenantDetail/TenantBasicDetails.vue'
import { useTenantsStore } from '../../src/store/tenants'
import { IonCard, IonCardHeader, IonCardContent, IonIcon, IonItem, IonLabel } from '@ionic/vue'

describe('TenantBasicDetails.vue', () => {
  let wrapper: any
  let tenantsStore: any

  const mockTenant = {
    id: 'tenant-1',
    name: 'Tenant Name',
    displayName: 'Tenant Display Name',
    emailSenderAddress: 'tenant@email.com',
    subDomain: 'tenant-sub',
    cognitoUserpoolId: 'cognito-123',
    logoUrl: 'https://logo.url/logo.png',
  }

  const mockT = (key: string) => {
    const translations: Record<string, string> = {
      details: 'Details',
      detailsUneditable: 'Details are read-only and cannot be edited.',
      tenantId: 'Tenant ID',
      tenantName: 'Tenant Name',
      displayName: 'Display Name',
      emailSenderAddress: 'Email Sender Address',
      subDomain: 'Subdomain',
      cognitoUserPoolReadOnly: 'Cognito User Pool',
      logo: 'Logo',
    }
    return translations[key] || key
  }

  beforeEach(() => {
    const pinia = createTestingPinia({ createSpy: vi.fn })
    tenantsStore = useTenantsStore()
    tenantsStore.currentTenant = mockTenant
    wrapper = mount(TenantBasicDetails, {
      global: {
        plugins: [pinia],
        components: {
          IonCard,
          IonCardHeader,
          IonCardContent,
          IonIcon,
          IonItem,
          IonLabel,
        },
        mocks: {
          $t: mockT,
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

  it('displays the correct title and subtitle', () => {
    const title = wrapper.find('h4')
    expect(title.exists()).toBe(true)
    expect(title.text()).toBe('Details')
    const subtitle = wrapper.find('.subtitle')
    expect(subtitle.exists()).toBe(true)
    expect(subtitle.text()).toBe('Details are read-only and cannot be edited.')
  })

  it('renders the create icon', () => {
    const icon = wrapper.find('ion-icon')
    expect(icon.exists()).toBe(true)
  })

  it('renders all labels correctly', () => {
    const labels = wrapper.findAll('h3')
    const labelTexts = labels.map(label => label.text())
    expect(labelTexts).toContain('Tenant ID')
    expect(labelTexts).toContain('Tenant Name')
    expect(labelTexts).toContain('Display Name:')
    expect(labelTexts).toContain('Email Sender Address')
    expect(labelTexts).toContain('Subdomain')
    expect(labelTexts).toContain('Subdomain:')
    expect(labelTexts).toContain('Cognito User Pool:')
    expect(labelTexts).toContain('Logo:')
  })

  it('renders all tenant details correctly', () => {
    // Tenant ID
    const id = wrapper.find('ion-item:nth-of-type(1) ion-label p')
    expect(id.exists()).toBe(true)
    expect(id.text()).toBe(mockTenant.id)
    // Tenant Name
    const name = wrapper.find('ion-item:nth-of-type(2) ion-label p')
    expect(name.exists()).toBe(true)
    expect(name.text()).toBe(mockTenant.name)
    // Display Name
    const displayName = wrapper.find('ion-item:nth-of-type(3) ion-label p')
    expect(displayName.exists()).toBe(true)
    expect(displayName.text()).toBe(mockTenant.displayName)
    // Email Sender Address
    const email = wrapper.find('ion-item:nth-of-type(4) ion-label p')
    expect(email.exists()).toBe(true)
    expect(email.text()).toBe(mockTenant.emailSenderAddress)
    // Subdomain (first)
    const subDomain1 = wrapper.find('ion-item:nth-of-type(5) ion-label p')
    expect(subDomain1.exists()).toBe(true)
    expect(subDomain1.text()).toBe(mockTenant.subDomain)
    // Subdomain (second)
    const subDomain2 = wrapper.find('ion-item:nth-of-type(6) ion-label p')
    expect(subDomain2.exists()).toBe(true)
    expect(subDomain2.text()).toBe(mockTenant.subDomain)
    // Cognito User Pool
    const cognito = wrapper.find('ion-item:nth-of-type(7) ion-label p')
    expect(cognito.exists()).toBe(true)
    expect(cognito.text()).toBe(mockTenant.cognitoUserpoolId)
    // Logo
    const logo = wrapper.find('ion-item:nth-of-type(8) ion-label p')
    expect(logo.exists()).toBe(true)
    expect(logo.text()).toBe(mockTenant.logoUrl)
  })
})
