import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import Pagination from '../../src/components/shared/Pagination.vue'

describe('Pagination.vue', () => {
  let wrapper: VueWrapper<any>
  const defaultProps = {
    currentPage: 2,
    totalPages: 5,
    itemsPerPage: 10,
  }

  beforeEach(() => {
    wrapper = mount(Pagination, {
      props: defaultProps,
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.pagination-container').exists()).toBe(true)
    expect(wrapper.find('.pagination').exists()).toBe(true)
  })

  it('renders CustomSelect with correct props', () => {
    const itemsPerPageSelector = wrapper.findComponent({ name: 'CustomSelect' })
    expect(itemsPerPageSelector.props('selectArray').length).toBe(4)
    expect(itemsPerPageSelector.props('defaultSelected')).toEqual({
      id: '10',
      value: 10,
      label: '10',
    })
  })

  it('applies active class to current page button', () => {
    const currentPageBtn = wrapper.find('[data-testid="currentPage"]')
    expect(currentPageBtn.classes()).toContain('active')
  })

it('emits updateCurrentPage event when a page button is clicked', async () => {
  // grab only clickable number buttons (exclude the active one)
  const clickable = wrapper
    .findAll('.page-button')
    .filter(b => !b.classes().includes('active'))

  // click the "next number" (from page 2 to 3)
  await clickable[clickable.length - 1].trigger('click')

  expect(wrapper.emitted()).toHaveProperty('updateCurrentPage')
  expect(wrapper.emitted('updateCurrentPage')?.[0]).toEqual([3])
})
  it('emits updateCurrentPage event when previous button is clicked', async () => {
    const prevButton = wrapper.find('[data-testid="prevPage"]')
    await prevButton.trigger('click')

    expect(wrapper.emitted()).toHaveProperty('updateCurrentPage')
    expect(wrapper.emitted('updateCurrentPage')?.[0]).toEqual([1])
  })

  it('emits updateCurrentPage event when next button is clicked', async () => {
    const nextButton = wrapper.find('[data-testid="nextPage"]')
    await nextButton.trigger('click')

    expect(wrapper.emitted()).toHaveProperty('updateCurrentPage')
    expect(wrapper.emitted('updateCurrentPage')?.[0]).toEqual([3])
  })

  it('calls firstPage and emits event', async () => {
    await wrapper.find('.firstPage').trigger('click')
    expect(wrapper.emitted('updateCurrentPage')?.[0]).toEqual([1])
  })

  it('calls lastPage and emits event', async () => {
    await wrapper.find('.lastPage').trigger('click')
    expect(wrapper.emitted('updateCurrentPage')?.[0]).toEqual([5])
  })

  it('does not emit if prev/next/first/last clicked on disabled state', async () => {
    wrapper = mount(Pagination, {
      props: { ...defaultProps, currentPage: 1 },
    })
    await wrapper.find('[data-testid="prevPage"]').trigger('click')
    await wrapper.find('.firstPage').trigger('click')
    expect(wrapper.emitted('updateCurrentPage')).toBeUndefined()
  })

  it('handles updateItemsPerPage and increments selectKey', async () => {
    const oldKey = wrapper.vm.selectKey
    const itemsPerPageSelector = wrapper.findComponent({ name: 'CustomSelect' })
    await itemsPerPageSelector.vm.$emit('selectValue', { id: '25', value: 25 })
    expect(wrapper.emitted('updateItemsPerPage')?.[0]).toEqual([25])
    expect(wrapper.vm.selectKey).toBe(oldKey + 1)
  })

  it('calls handleKeyDown with ArrowLeft and ArrowRight', async () => {
    const spyPrev = vi.spyOn(wrapper.vm, 'prevPage')
    const spyNext = vi.spyOn(wrapper.vm, 'nextPage')

    await wrapper.find('.pagination').trigger('keydown', { key: 'ArrowLeft' })
    await wrapper.find('.pagination').trigger('keydown', { key: 'ArrowRight' })

    expect(spyPrev).toHaveBeenCalled()
    expect(spyNext).toHaveBeenCalled()
  })
})
