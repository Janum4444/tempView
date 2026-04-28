import { mount, flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ParentOrganizationsCard from '../../../../../src/components/cards/organizationDetail/ParentOrganizationsCard.vue'

const mockPush = vi.fn()
const mockGetOrganizationParentTree = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

vi.mock('@/store/organizations', () => ({
  useOrganizationsStore: () => ({
    getOrganizationParentTree: mockGetOrganizationParentTree,
  }),
}))

vi.mock('@/store/auth', () => ({
  useAuthStore: () => ({
    getUserContextRoles: ['role-a', 'role-b'],
  }),
}))

describe('ParentOrganizationsCard.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls parent tree API with user roles and organization id', async () => {
    mockGetOrganizationParentTree.mockResolvedValueOnce([])

    mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()

    expect(mockGetOrganizationParentTree).toHaveBeenCalledWith(
      ['role-a', 'role-b'],
      'org-current'
    )
  })

  it('renders parents from tree and excludes current organization', async () => {
    mockGetOrganizationParentTree.mockResolvedValueOnce([
      { id: 'org-parent-1', displayName: 'Parent One', classification: 'tenant' },
      { id: 'org-current', displayName: 'Current Org', classification: 'region' },
      { id: 'org-parent-2', displayName: 'Parent Two', classification: 'client' },
    ])

    const wrapper = mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()

    const rows = wrapper.findAll('ion-item')
    expect(rows).toHaveLength(2)
    expect(wrapper.text()).toContain('Parent One')
    expect(wrapper.text()).toContain('Parent Two')
    expect(wrapper.text()).not.toContain('Current Org')
  })

  it('shows empty state when no parent orgs remain after filtering', async () => {
    mockGetOrganizationParentTree.mockResolvedValueOnce([
      { id: 'org-current', displayName: 'Current Org', classification: 'region' },
    ])

    const wrapper = mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('No parent organizations found.')
    expect(wrapper.findAll('ion-item')).toHaveLength(0)
  })

  it('falls back to empty state when fetch fails', async () => {
    mockGetOrganizationParentTree.mockRejectedValueOnce(new Error('network error'))

    const wrapper = mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()

    expect(wrapper.text()).toContain('No parent organizations found.')
  })

  it('navigates to organization detail when a parent is clicked', async () => {
    mockGetOrganizationParentTree.mockResolvedValueOnce([
      { id: 'org-parent-1', displayName: 'Parent One', classification: 'tenant' },
    ])

    const wrapper = mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()
    await wrapper.find('ion-item').trigger('click')

    expect(mockPush).toHaveBeenCalledWith({
      name: 'OrganizationDetail',
      params: { id: 'org-parent-1' },
    })
  })

  it('refetches parents when organizationId prop changes', async () => {
    mockGetOrganizationParentTree
      .mockResolvedValueOnce([{ id: 'org-parent-1', displayName: 'Parent One' }])
      .mockResolvedValueOnce([{ id: 'org-parent-9', displayName: 'Parent Nine' }])

    const wrapper = mount(ParentOrganizationsCard, {
      props: { organizationId: 'org-current' },
    })

    await flushPromises()
    await wrapper.setProps({ organizationId: 'org-other' })
    await flushPromises()

    expect(mockGetOrganizationParentTree).toHaveBeenNthCalledWith(
      1,
      ['role-a', 'role-b'],
      'org-current'
    )
    expect(mockGetOrganizationParentTree).toHaveBeenNthCalledWith(
      2,
      ['role-a', 'role-b'],
      'org-other'
    )
    expect(wrapper.text()).toContain('Parent Nine')
  })
})
