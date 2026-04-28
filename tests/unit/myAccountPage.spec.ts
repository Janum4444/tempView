import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AccountPage from './../../src/views/MyAccountPage.vue';
import { createTestingPinia } from '@pinia/testing'
import { useAuthStore, User } from './../../src/store/auth'
import { useAppStore } from './../../src/store/app'
import { IonPage, IonContent, IonCard, IonCardContent, IonGrid, IonRow, IonCol, IonBreadcrumbs, IonBreadcrumb } from '@ionic/vue'
import AccountUserInfo from './../../src/components/account-security/AccountUserInfo.vue';
import AccountSecurity from './../../src/components/account-security/AccountSecurity.vue';
import AccountMergeStatus from './../../src/components/AccountMergeStatus/AccountMergeStatus.vue';

describe('AccountPage', () => {
  let wrapper: any
  let authStore: any
  let appStore: any
  
  const mockUserInfo = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
  }

  beforeEach(() => {
    wrapper = mount(AccountPage, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: false
          })
        ],
        components: {
          IonPage,
          IonContent,
          IonCard,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonBreadcrumbs,
          IonBreadcrumb,
          AccountUserInfo,
          AccountSecurity,
          AccountMergeStatus
        },
        mocks: {
          $t: (key: string) => key
        }
      }
    })

    authStore = useAuthStore()
    appStore = useAppStore()
    
    authStore.accountInformation = mockUserInfo
  })

  it('renders the component', () => {
    expect(wrapper.findComponent(IonPage).exists()).toBe(true)
    expect(wrapper.findComponent(IonContent).exists()).toBe(true)
  })

  it('displays the correct breadcrumb title', () => {
    const breadcrumb = wrapper.findComponent(IonBreadcrumb)
    expect(breadcrumb.text()).toBe('myAccount.title')
  })

  it('displays the subtitle text', () => {
    expect(wrapper.find('.subtitle').text()).toBe('viewApp')
  })

  it('renders the main card with correct structure', () => {
    const card = wrapper.findComponent(IonCard)
    expect(card.exists()).toBe(true)
    expect(card.findComponent(IonCardContent).exists()).toBe(true)
    expect(card.findComponent(IonGrid).exists()).toBe(true)
  })

  it('computes parentPage correctly based on appStore.userOnly', async () => {
    appStore.userOnly = true
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.parentPage).toBe('/accountsettings')
    
    appStore.userOnly = false
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.parentPage).toBe('home')
  })


  it('has correct styling classes', () => {
    expect(wrapper.find('.main-card').exists()).toBe(true)
    expect(wrapper.find('.subtitle').exists()).toBe(true)
    expect(wrapper.find('.breadcrumbColor').exists()).toBe(true)
  })

  it('has responsive column sizing', () => {
    const cols = wrapper.findAllComponents(IonCol)
    expect(cols[0].props('size')).toBe('8')
    expect(cols[0].props('sizeMd')).toBe('4')
    expect(cols[0].props('sizeLg')).toBe('4')
  })
})