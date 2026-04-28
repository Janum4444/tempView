import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import AssignRoleModal from '@/components/modals/role/AssignRoleModal.vue'
import { createTestingPinia } from '@pinia/testing'
import { createI18n } from 'vue-i18n'
import en from '@/locale/en' // replace with actual

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en },
})

vi.mock('@ionic/vue', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    modalController: {
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        dismiss: vi.fn(),
        onDidDismiss: vi.fn().mockResolvedValue({}),
      }),
      dismiss: vi.fn(),
    },
  }
})
describe('AssignRoleModal.vue', () => {
  let wrapper: any

  beforeEach(() => {
    wrapper = mount(AssignRoleModal, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
          }),
          i18n,
        ],
      },
    })
  })

  it('renders correctly', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('emits close event when close icon is clicked', async () => {
    const closeBtn = wrapper.find('[data-test="close-icon"]')
    expect(closeBtn.exists()).toBe(true)
    await closeBtn.trigger('click')
    expect(wrapper.emitted()).toHaveProperty('close')
  })

  it('disables save button when no users are selected', async () => {
    ;(wrapper.vm as any).selectedUsers = []
    await wrapper.vm.$nextTick()
    const saveBtn = wrapper.find('[data-test="save-button"]')
    expect(saveBtn.exists()).toBe(true)
    expect((saveBtn.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('enables save button when users are selected', async () => {
    ;(wrapper.vm as any).selectedUsers = [{ id: 1, name: 'Test User' }]
    await wrapper.vm.$nextTick()
    const saveBtn = wrapper.find('[data-test="save-button"]')
    expect(saveBtn.attributes('disabled')).toBeUndefined()
  })

  it('should update selectedUsersList when handleSelectionChange is called', async () => {
    const sampleUsers = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ]

    // Access the internal method and call it manually
    wrapper.vm.handleSelectionChange(sampleUsers)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.selectedUsersList).toEqual(sampleUsers)
  })

  it('should emit "close" event when closeModal is called', async () => {
    wrapper.vm.closeModal()
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted()).toHaveProperty('close')
    expect(wrapper.emitted('close').length).toBe(1)
  })
})
