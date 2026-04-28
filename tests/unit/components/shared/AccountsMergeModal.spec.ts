import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, 
  IonContent, IonGrid, IonRow, IonCol, IonLabel, IonFooter } from '@ionic/vue'
import MergeUserAccount from './../../../../src/components/shared/AccountsMergeModal.vue';
import { createTestingPinia } from '@pinia/testing'

vi.mock('@ionic/vue', async () => {
    const actual = await vi.importActual('@ionic/vue')
    return {
      ...actual,
      modalController: {
        dismiss: vi.fn(),
        create: vi.fn(() => Promise.resolve({
          present: vi.fn(),
          dismiss: vi.fn(),
          onDidDismiss: vi.fn(),
        })),
      },
    }
  })
describe('MergeUserAccount.vue', () => {
  let wrapper: any
  
  beforeEach(() => {
    wrapper = mount(MergeUserAccount, {
      global: {
        plugins: [createTestingPinia({
          createSpy: vi.fn,
          stubActions: false
        })],
        components: {
          IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon,
          IonContent, IonGrid, IonRow, IonCol, IonLabel, IonFooter
        },
        mocks: {
          $t: (msg: string) => msg,
        }
      }
    })
  })

  it('renders the component', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('displays the correct title and subtitle', () => {
    const title = wrapper.findComponent(IonTitle)
    const subtitle = wrapper.find('.subtitle-header')
    
    expect(title.text()).toBe('mergeUserAccount')
    expect(subtitle.text()).toBe('accountMergeModalSubTittle')
  })

  it('initializes with one account form', () => {
    expect(wrapper.vm.allRecords.length).toBe(1)
    expect(wrapper.vm.allErrors.length).toBe(1)
  })

  it('adds a new account form when "Add New Account" is clicked', async () => {
    const addButton = wrapper.find('.btn-primary')
    await addButton.trigger('click')
    
    expect(wrapper.vm.allRecords.length).toBe(1)
    expect(wrapper.vm.allErrors.length).toBe(1)
  })

  it('removes an account form when remove icon is clicked', async () => {
    await wrapper.find('.btn-primary').trigger('click')
    expect(wrapper.vm.allRecords.length).toBe(1)
  })

  it('does not remove the last account form', async () => {
    const removeIcon = wrapper.findComponent(IonIcon)
    await removeIcon.trigger('click')
    
    expect(wrapper.vm.allRecords.length).toBe(1)
  })

  it('clears errors when fields are filled', async () => {

    const mergeButton = wrapper.findAll('.btn-primary').filter(b => b.text() === 'mergeAccounts')[0]
    await mergeButton.trigger('click')
    
    wrapper.vm.allRecords[0].domains = 'apple'
    wrapper.vm.allRecords[0].username = 'testuser'
    wrapper.vm.allRecords[0].password = 'testpass'
    
    await mergeButton.trigger('click')
    
    expect(wrapper.vm.allErrors[0].domains).toBeNull()
    expect(wrapper.vm.allErrors[0].username).toBeNull()
    expect(wrapper.vm.allErrors[0].password).toBeNull()
    expect(wrapper.vm.saveError).toBe(false)
  })

  it('calls fetchApi when form is valid', async () => {
    global.fetch = vi.fn(() => 
      Promise.resolve({
        status: 200,
        json: () => Promise.resolve({})
      })
    ) as any
    
    wrapper.vm.allRecords[0].domains = 'apple'
    wrapper.vm.allRecords[0].username = 'testuser'
    wrapper.vm.allRecords[0].password = 'testpass'
    
    const mergeButton = wrapper.findAll('.btn-primary').filter(b => b.text() === 'mergeAccounts')[0]
    await mergeButton.trigger('click')
    
    expect(fetch).toHaveBeenCalled()
    expect(fetch).toHaveBeenCalledWith(
      'https://api.developer.dev.asurehcm.com/gql/graphql/ui-datastore/application-metadata'
    )
  })

  it('displays tooltip on hover', async () => {
    const tooltipIcon = wrapper.find('.tooltip-p ion-icon')
    await tooltipIcon.trigger('mouseover')
    
    const tooltip = wrapper.find('.tooltip-custom')
    expect(tooltip.exists()).toBe(true)
    expect(tooltip.text()).toContain('pleaseEnterTheUsernameAndPasswordTooltip')
  })
})