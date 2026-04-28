import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AccountMergeRow from './../../../../src/components/AccountMergeStatus/AccountMergeRow.vue';
import { IonRow, IonCol, IonCard, IonCardContent, IonGrid, IonIcon } from '@ionic/vue'

describe('AccountMergeRow.vue', () => {
  const mockRequest = {
    id: '1',
    applicationId: 'APP123',
    domain: 'example.com',
    status: 'inProgress',
    mergeDate: '2023-05-15',
    tenant: 'Tenant A',
    username: 'user1',
    applications: 'App1, App2',
    modified: '2023-05-10'
  }

  it('renders table row when viewMode is "table"', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: mockRequest,
        viewMode: 'table'
      },
      global: {
        components: {
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    expect(wrapper.find('.account-merge-table-row').exists()).toBe(true)
    expect(wrapper.find('[data-testid="AccountMergeRow-table-row-1"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="AccountMergeRow-col-applicationId"]').text()).toContain('APP123')
    expect(wrapper.find('[data-testid="AccountMergeRow-col-domain"]').text()).toContain('example.com')
    expect(wrapper.find('[data-testid="AccountMergeRow-col-status"]').text()).toContain('inProgress')
    expect(wrapper.find('[data-testid="AccountMergeRow-col-mergeDate"]').text()).toContain('2023-05-15')
  })

  it('renders card when viewMode is "card"', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: mockRequest,
        viewMode: 'card'
      },
      global: {
        components: {
          IonCard,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    expect(wrapper.find('.account-merge-card').exists()).toBe(true)
    expect(wrapper.find('[data-testid="AccountMergeRow-card-1"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-tenant"]').text()).toContain('Tenant A')
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-username"]').text()).toContain('user1')
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-applications"]').text()).toContain('App1, App2')
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-status"]').text()).toContain('inProgress')
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-mergeDate"]').text()).toContain('2023-05-15')
    expect(wrapper.find('[data-testid="AccountMergeRow-card-row-modified"]').text()).toContain('2023-05-10')
  })

  it('displays correct status icon and color for inProgress status', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: { ...mockRequest, status: 'inProgress' },
        viewMode: 'table'
      },
      global: {
        components: {
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    const icon = wrapper.findComponent(IonIcon)
    expect(icon.classes()).toContain('inProgress')
    expect(wrapper.find('.statusLabel').classes()).toContain('inProgress')
  })

  it('displays correct status icon and color for complete status', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: { ...mockRequest, status: 'complete' },
        viewMode: 'table'
      },
      global: {
        components: {
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    const icon = wrapper.findComponent(IonIcon)
    expect(icon.classes()).toContain('complete')
    expect(wrapper.find('.statusLabel').classes()).toContain('complete')
  })

  it('displays correct status icon and color for alert status', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: { ...mockRequest, status: 'alert' },
        viewMode: 'table'
      },
      global: {
        components: {
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    const icon = wrapper.findComponent(IonIcon)
    expect(icon.classes()).toContain('alert')
    expect(wrapper.find('.statusLabel').classes()).toContain('alert')
  })

  it('validates viewMode prop correctly', () => {
    const validator = AccountMergeRow.props.viewMode.validator as (value: string) => boolean

    expect(validator('table')).toBe(true)
    expect(validator('card')).toBe(true)
    expect(validator('invalid')).toBe(false)
  })
  
  it('renders correct data-item layout in card mode', () => {
    const wrapper = mount(AccountMergeRow, {
      props: {
        request: mockRequest,
        viewMode: 'card'
      },
      global: {
        components: {
          IonCard,
          IonCardContent,
          IonGrid,
          IonRow,
          IonCol,
          IonIcon
        },
        mocks: {
          $t: (key: string) => key,
          $options: { name: 'AccountMergeRow' }
        }
      }
    })

    const rows = wrapper.findAll('.data-item-row')
    expect(rows.length).toBe(6)
    
    const firstRow = rows[0]
    expect(firstRow.find('.data-item-label').text()).toBe('tenant')
    expect(firstRow.find('.data-item-value').text()).toBe('Tenant A')
    
    const statusRow = rows[3]
    expect(statusRow.find('.data-item-label').text()).toBe('status')
    expect(statusRow.find('.statusLabel').text()).toBe('inProgress')
  })
})