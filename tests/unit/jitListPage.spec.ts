import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import JitListPage from '../../src/views/JitListPage.vue'
import { useJitStore } from '../../src/store/jit'

describe('JitListPage.vue', () => {
  let wrapper: any
  let jitStore: any

  const mockMigrations = {
    1344: [
      {
        id: '3f',
        name: 'Testing Migration',
        asureIdentityEnabled: true,
        externalClientApplicationId: '123',
        externalClientApplicationName: 'asure',
        jitEnabled: false,
        jitTerminationDate: '2025-09-27T15:18:52.935Z',
        originUri: 'https://example.com',
        tenantCompanyId: '1344',
      },
    ],
  }

  const mockT = (key: string) => {
    const translations: Record<string, string> = {
      noMigrationFound: 'No Migration found.',
    }

    return translations[key] || key
  }

  beforeEach(() => {
    const pinia = createTestingPinia({ createSpy: vi.fn })
    jitStore = useJitStore()

    jitStore.currentMigrationList = Object.values(mockMigrations).flat()
    jitStore.fetchMoreMigrations = vi.fn()

    wrapper = mount(JitListPage, {
      global: {
        plugins: [pinia],
        mocks: {
          $t: mockT,
        },
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('h1').text()).toBe('jitList')
    expect(wrapper.find('p').text()).toBe('jitListDescription')
  })

  it('renders the correct number of rows', () => {
    const rows = wrapper.findAllComponents({ name: 'JitListTableRow' })
    expect(rows.length).toBe(jitStore.currentMigrationList.length)
  })

  it('displays no migrations found message when list is empty', async () => {
    jitStore.currentMigrationList = []
    await wrapper.vm.$nextTick()
    const noMigrationsMessage = wrapper.find('p[data-testid="no-migrations"]')
    expect(noMigrationsMessage.text()).toBe('No Migration found.')
  })

  it('calls fetchMoreMigrations on infinite scroll', async () => {
    const infiniteScroll = wrapper.find('ion-infinite-scroll')
    const event = { target: { complete: vi.fn() } }

    await wrapper.vm.loadMoreData(event)

    expect(jitStore.fetchMoreMigrations).toHaveBeenCalled()
    expect(event.target.complete).toHaveBeenCalled()
  })
})
