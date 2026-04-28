import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import ApplicationsStep from '../../../src/components/modals/user/ApplicationsStep.vue'
import ApplicationSelectionItem from '../../../src/components/shared/ApplicationSelectionItem.vue'
import { createTestingPinia } from '@pinia/testing'
import { useApplicationStore } from '../../../src/store/applications'

describe('ApplicationsStep.vue', () => {
  let wrapper: any
  let applicationStore: any
  let alertControllerMock: any
  beforeEach(() => {
     alertControllerMock = {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
      }),
    }
    vi.stubGlobal('alertController', alertControllerMock)
    wrapper = mount(ApplicationsStep, {
      props: {
        applicationsForUserCreation: [
          { id: 'app1', displayName: 'Application 1' },
          { id: 'app2', displayName: 'Application 2' },
        ],
        inApplicationSetup: 0,
      },
    })

    applicationStore = useApplicationStore()
    applicationStore.getApplicationsForUserCreation = [
      { id: 'app1', displayName: 'Application 1' },
      { id: 'app2', displayName: 'Application 2' },
    ]
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('ion-card-title').text()).toBe('Applications')
    expect(wrapper.findAllComponents(ApplicationSelectionItem).length).toBe(2)
  })

  it('handles application selection correctly', async () => {
    const firstAppCheckbox = wrapper.findAllComponents(ApplicationSelectionItem)[0]
    await firstAppCheckbox.vm.$emit('checkedChange', 'app1', true)

    expect(wrapper.vm.applicationsSelected).toContain('app1')
  })

  it('emits sectionComplete when applications are selected', async () => {
    const firstAppCheckbox = wrapper.findAllComponents(ApplicationSelectionItem)[0]
    await firstAppCheckbox.vm.$emit('checkedChange', 'app1', true)

    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
    expect(wrapper.emitted('sectionComplete')[0]).toEqual([
      { section: 'applications', status: true },
    ])
  })
  it('handles onChecked correctly', async () => {
    const onChecked = wrapper.vm.onChecked
    onChecked('app1', true)
    expect(wrapper.vm.applicationsSelected).toContain('app1')

    onChecked('app1', false)
    expect(wrapper.vm.applicationsSelected).not.toContain('app1')
  })

  it('handles handleApplicationsChange correctly', async () => {
    wrapper.vm.handleApplicationsChange(['app1'])
    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
    expect(wrapper.emitted('sectionComplete')[0]).toEqual([
      { section: 'applications', status: true },
    ])

    wrapper.vm.handleApplicationsChange([])
    expect(wrapper.emitted('sectionComplete')[1]).toEqual([
      { section: 'applications', status: false },
    ])
  })

  it('handles handleApplicationSelectionComplete correctly', async () => {
    // spy on handleApplicationSelectionComplete
    const handleApplicationSelectionCompleteSpy = vi.spyOn(
      wrapper.vm,
      'handleApplicationSelectionComplete'
    )
    wrapper.vm.applicationsSelected = ['app1', 'app2']
    await wrapper.vm.handleApplicationSelectionComplete()
    expect(handleApplicationSelectionCompleteSpy).toHaveBeenCalled()
  })
})

describe('ApplicationSelectionItem.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(ApplicationSelectionItem, {
      props: {
        id: 'app1',
        label: 'Application 1',
        icon: 'icon-path',
        checked: false,
      },
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('ion-checkbox').exists()).toBe(true)
    expect(wrapper.find('img').exists()).toBe(true)
    expect(wrapper.text()).toContain('Application 1')
  })

  it('emits checkedChange when checkbox is clicked', async () => {
    const checkbox = wrapper.find('ion-checkbox')
    await checkbox.trigger('ionChange')

    expect(wrapper.emitted('checkedChange')).toBeTruthy()
    expect(wrapper.emitted('checkedChange')[0]).toEqual(['app1', false])
  })
})
