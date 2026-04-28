import { mount, flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ChildOrganizationsCard from '../../../../../src/components/cards/organizationDetail/ChildOrganizationsCard.vue'

const mockPush = vi.fn()
const mockReturnChildOrganizations = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

vi.mock('@/store/organizations', () => ({
  useOrganizationsStore: () => ({
    returnChildOrganizations: mockReturnChildOrganizations,
  }),
}))

describe('ChildOrganizationsCard.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls store with organization id and renders children list', async () => {
    mockReturnChildOrganizations.mockResolvedValueOnce([
      {
        id: 'org-root',
        children: [
          { id: 'org-child-1', displayName: 'Child One', classification: 'client' },
          { id: 'org-child-2', displayName: 'Child Two', classification: 'region' },
        ],
      },
    ])

    const wrapper = mount(ChildOrganizationsCard, {
      props: { organizationId: 'org-root' },
    })

    await flushPromises()

    expect(mockReturnChildOrganizations).toHaveBeenCalledWith(['org-root'])
    const rows = wrapper.findAll('ion-item')
    expect(rows).toHaveLength(2)
    expect(wrapper.text()).toContain('Child One')
    expect(wrapper.text()).toContain('Child Two')
  })

  it('shows empty state when there are no children', async () => {
    mockReturnChildOrganizations.mockResolvedValueOnce([])

    const wrapper = mount(ChildOrganizationsCard, {
      props: { organizationId: 'org-root' },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('No child organizations found.')
    expect(wrapper.findAll('ion-item')).toHaveLength(0)
  })

  it('falls back to empty state when fetch fails', async () => {
    mockReturnChildOrganizations.mockRejectedValueOnce(new Error('network error'))

    const wrapper = mount(ChildOrganizationsCard, {
      props: { organizationId: 'org-root' },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('No child organizations found.')
  })

  it('navigates to organization detail when a child is clicked', async () => {
    mockReturnChildOrganizations.mockResolvedValueOnce([
      {
        id: 'org-root',
        children: [{ id: 'org-child-1', displayName: 'Child One', classification: 'client' }],
      },
    ])

    const wrapper = mount(ChildOrganizationsCard, {
      props: { organizationId: 'org-root' },
    })

    await flushPromises()
    await wrapper.find('ion-item').trigger('click')

    expect(mockPush).toHaveBeenCalledWith({
      name: 'OrganizationDetail',
      params: { id: 'org-child-1' },
    })
  })

  it('refetches when organizationId prop changes', async () => {
    mockReturnChildOrganizations
      .mockResolvedValueOnce([
        {
          id: 'org-root',
          children: [{ id: 'org-child-1', displayName: 'Child One', classification: 'client' }],
        },
      ])
      .mockResolvedValueOnce([
        {
          id: 'org-new',
          children: [{ id: 'org-child-9', displayName: 'Child Nine', classification: 'region' }],
        },
      ])

    const wrapper = mount(ChildOrganizationsCard, {
      props: { organizationId: 'org-root' },
    })

    await flushPromises()
    await wrapper.setProps({ organizationId: 'org-new' })
    await flushPromises()

    expect(mockReturnChildOrganizations).toHaveBeenNthCalledWith(1, ['org-root'])
    expect(mockReturnChildOrganizations).toHaveBeenNthCalledWith(2, ['org-new'])
    expect(wrapper.text()).toContain('Child Nine')
  })
})
