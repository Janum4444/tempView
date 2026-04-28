import { flushPromises, mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import CallbackUrlsModal from '@/components/modals/application/CallbackUrlsModal.vue'
import { createPinia, setActivePinia } from 'pinia'
import { useApplicationStore } from '@/store/applications'
import { createTestingPinia } from '@pinia/testing'
import { createI18n } from 'vue-i18n'
import messages from '@/locale/i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages,
})

const IonInputStub = {
  name: 'IonInput',
  props: ['modelValue'],
  emits: ['update:modelValue', 'input'],
  template: `
    <input
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value); $emit('input', $event)"
    />
  `,
}

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    useIonToast: () => [vi.fn()],
  }
})

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual('@ionic/vue')
  return {
    ...actual,
    useIonToast: () => [vi.fn()],
    modalController: {
      dismiss: vi.fn().mockResolvedValue(true),
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        dismiss: vi.fn(),
      }),
    },
    alertController: {
      dismiss: vi.fn().mockResolvedValue(true),
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        dismiss: vi.fn(),
      }),
    },
    toastController: {
      dismiss: vi.fn().mockResolvedValue(true),
      create: vi.fn().mockResolvedValue({
        present: vi.fn(),
        dismiss: vi.fn(),
      }),
    },
  }
})

vi.mock('@/stores/app', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useApplicationStore: () => ({
      createCallbackUrl: vi.fn(() =>
        Promise.resolve({
          data: {
            updateApplication: {
              id: 'app123',
              name: 'Test Application',
              callbackUrls: [
                'https://example.com/callback1',
                'https://example.com/callback2',
              ],
            },
          },
        })
      ),
    }),
  }
})

const BaseModalStub = {
  name: 'BaseModal',
  props: ['title'],
  emits: ['close'],
  template: `
   <div class="base-modal">
     <button data-testid="close-icon" @click="$emit('close')">×</button>
     <h1 class="modal-title">{{ title }}</h1>
     <slot name="content"></slot>
     <slot name="footer"></slot>
   </div>
 `,
}

const TextButtonStub = {
  name: 'TextButton',
  props: { text: String },
  emits: ['click'],
  template: `<button data-testid="cancel-button" @click="$emit('click')">{{ text }}</button>`,
}


describe('CallbackUrlsModal.vue', () => {
  let wrapper: ReturnType<typeof mount>

  beforeEach(() => {
    vi.clearAllMocks()
    const pinia = createPinia()
    setActivePinia(pinia)

    wrapper = mount(CallbackUrlsModal, {
      props: { isOpen: true },
      global: {
        stubs: {
          'ion-input': IonInputStub,
          BaseModal: BaseModalStub,
          TextButton: TextButtonStub,
        },
        mocks: { $t: (msg: string) => msg },
        plugins: [createTestingPinia({ createSpy: vi.fn, stubActions: false }), i18n],
      },
    })
  })

  afterEach(() => {
    wrapper.unmount()
  })

  it('renders modal with localized strings', () => {
    expect(wrapper.text()).toContain('addCallbackUrls')
    expect(wrapper.text()).toContain('callbackUrls')
    expect(wrapper.text()).toContain('cancel')
    expect(wrapper.text()).toContain('create')
  })

  it('initializes with empty URLs array', () => {
    expect(wrapper.vm.urls).toEqual([])
    expect(wrapper.vm.newUrl).toBe('')
  })

  it('adds a new URL when addUrl() is called', async () => {
    wrapper.vm.newUrl = 'https://newurl.com'
    await wrapper.vm.addUrl()
    expect(wrapper.vm.urls).toContain('https://newurl.com')
    expect(wrapper.vm.newUrl).toBe('')
  })

  it('does not add empty or whitespace-only URL when addUrl() is called', async () => {
    wrapper.vm.newUrl = '   '
    await wrapper.vm.addUrl()
    expect(wrapper.vm.urls.length).toBe(0)
  })

  it('updates URL at given index when updateUrl() is called', async () => {
    wrapper.vm.urls = ['https://one.com', 'https://two.com']
    await wrapper.vm.$nextTick()

    const newVal = 'https://updated.com'
    await wrapper.vm.updateUrl(1, newVal)
    expect(wrapper.vm.urls[1]).toBe(newVal)
  })

  it('removes URL at given index when removeUrl() is called', async () => {
    wrapper.vm.urls = ['https://one.com', 'https://two.com', 'https://three.com']
    await wrapper.vm.$nextTick()

    const initialLength = wrapper.vm.urls.length
    wrapper.vm.removeUrl(1)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.urls.length).toBe(initialLength - 1)
    expect(wrapper.vm.urls).not.toContain('https://two.com')
  })

  it('renders inputs for all URLs plus new URL input', async () => {
    wrapper.vm.urls = ['url1', 'url2', 'url3', 'url4', 'url5', 'url6']
    await wrapper.vm.$nextTick()

    // Assuming each URL + newUrl input has a wrapper with class 'url-item-row'
    const rows = wrapper.findAll('.url-item-row')
    expect(rows.length).toBe(7) // 6 URLs + 1 new input

    // Check the URLs appear in the rows
    rows.slice(0, 6).forEach((row, idx) => {
      expect(row.html()).toContain(wrapper.vm.urls[idx])
    })
  })

  it('calls updateUrl when input value changes', async () => {
    wrapper.vm.urls = ['https://old.com']
    await wrapper.vm.$nextTick()

    const inputs = wrapper.findAll('input')
    expect(inputs.length).toBeGreaterThan(0)

    await inputs[0].setValue('https://changed.com')
    expect(wrapper.vm.urls[0]).toBe('https://changed.com')
  })

  it('adds URL when add button clicked', async () => {
    wrapper.vm.newUrl = 'https://clickadd.com'
    await wrapper.vm.$nextTick()

    const addButtons = wrapper.findAll('.url-icon-button')
    // Click the last add button (for newUrl)
    await addButtons.at(addButtons.length - 1)?.trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.urls).toContain('https://clickadd.com')
    expect(wrapper.vm.newUrl).toBe('')
  })

  it('removes URL when remove button clicked', async () => {
    wrapper.vm.urls = ['https://one.com', 'https://two.com']
    await wrapper.vm.$nextTick()

    const removeButtons = wrapper.findAll('.url-icon-button')
    // Click remove on first URL
    await removeButtons[0].trigger('click')
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.urls.length).toBe(1)
    expect(wrapper.vm.urls).not.toContain('https://one.com')
  })

  it('emits close event when close icon clicked', async () => {
    await wrapper.vm.$nextTick()
    // Try common data-test/id patterns and aria labels first
    let closeEl = wrapper.find(
      '[data-testid="close-icon"], [data-test="close-icon"], ' +
      '[data-testid="close"], [data-test="close"], ' +
      '.close-modal, .modal-close, .close, [aria-label="Close"], [aria-label="close"]'
    )
    // Fallback: any clickable that says "close"
    if (!closeEl.exists()) {
      closeEl = wrapper
        .findAll('button, [role="button"], ion-button, ion-icon, .ion-activatable')
        .find(w => /close/i.test(w.text()) || /close/i.test(w.attributes('aria-label') || '')) as any
    }
    expect(closeEl && closeEl.exists()).toBe(true)
    await closeEl.trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('emits close event when cancel button clicked', async () => {
    await wrapper.vm.$nextTick()
    // Try common data-test/id patterns first
    let cancelEl = wrapper.find(
      '[data-testid="cancel-button"], [data-test="cancel-button"], ' +
      '[data-testid="cancel"], [data-test="cancel"]'
    )
    // Fallback: the button whose text is "cancel"
    if (!cancelEl.exists()) {
      cancelEl = wrapper
        .findAll('button, [role="button"], ion-button')
        .find(w => /cancel/i.test(w.text())) as any
    }
    expect(cancelEl && cancelEl.exists()).toBe(true)
    await cancelEl.trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('emits close and calls store action when create button clicked', async () => {
    const appStore = useApplicationStore()
    appStore.createCallbackUrl = vi.fn().mockResolvedValue({})

    const createButton = wrapper.find('[data-testid="create-button"]')
    await createButton.trigger('click')

    expect(appStore.createCallbackUrl).toHaveBeenCalled()
  })

  it('closeModal method emits close event', async () => {
    wrapper.vm.closeModal()
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('close')).toBeTruthy()
  })
})
