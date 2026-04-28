import { mount } from '@vue/test-utils'
import CallbackComponent from './../../../../src/components/callbacks/Callbacks.vue'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { alertController, IonicVue, modalController } from '@ionic/vue'
import { createI18n } from 'vue-i18n'
import en from '../../../../src/locale/en'
const global = {
  mocks: {
    $t: (msg: string) => msg, // mock translation key return
  },
}

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en },
})
describe('CallbackComponent', () => {

  const defaultProps = {
    callbackUrls: [
      {
        value: 'https://test.dev.example.com/callback/1',
        id: '1'
      },
      {
        value: 'https://test.dev.example.com/callback/2',
        id: '2'
      }],
    applicationId: "app-12345",
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly with default props', async () => {
    const wrapper = mount(CallbackComponent, {
      props: defaultProps,
      global: {
        plugins: [IonicVue, i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      }
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.find('h4').text()).toBe('Callback URLs')
    expect(wrapper.find('.subtitle').text()).toBe('Allowed urls for callback from authorization.')
    expect(wrapper.find('ion-button').text()).toBe('Create New Callback')
  })

  it('displays the correct number of callback URLs', async () => {
    const wrapper = mount(CallbackComponent, {
      props: defaultProps,
      global: {
        plugins: [IonicVue, i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      }
    })

    await wrapper.vm.$nextTick()

    const items = wrapper.findAllComponents({ name: 'IonItem' })
    expect(items.length).toBe(defaultProps.callbackUrls.length)

    defaultProps.callbackUrls.forEach((url, index) => {
      expect(items[index].text()).toContain(url.value)
    })
  })

  it('shows empty state when no callback URLs are provided', async () => {
    const wrapper = mount(CallbackComponent, {
      props: { callbackUrls: [], applicationId: "app-12345" },
      global: {
        plugins: [IonicVue, i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      }
    })

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.callback-empty-state').text()).toBe('No callback URLs added yet.')
    expect(wrapper.findAllComponents({ name: 'IonItem' }).length === 0)
  })

  it('Create new callback URL', async () => {
    // Mock the modalController.create function
    modalController.create = vi.fn().mockResolvedValue({
      present: vi.fn(),
      onDidDismiss: vi.fn().mockResolvedValue({ data: { url: 'https://new.callback.url' } })
    });

    const wrapper = mount(CallbackComponent, {
      props: defaultProps,
      global: {
        plugins: [IonicVue, i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      }
    });

    await wrapper.vm.$nextTick();

    // Find the "Create New Callback" button and click it
    const createButton = wrapper.find('ion-button');
    expect(createButton.exists()).toBe(true); // Ensure the button exists
    await createButton.trigger('click');

    await wrapper.vm.$nextTick();

    // Verify that modalController.create was called
    expect(modalController.create).toHaveBeenCalled();
  });

  it('deletes a callback URL when trash icon is clicked', async () => {
    // Mock the alertController.create function
    const mockAlert = {
      present: vi.fn(),
    };
    alertController.create = vi.fn().mockResolvedValue(mockAlert);

    const wrapper = mount(CallbackComponent, {
      props: defaultProps,
      global: {
        plugins: [IonicVue, i18n],
        mocks: {
          $t: (key: string) => en[key as keyof typeof en] || key,
        },
      }
    });

    await wrapper.vm.$nextTick();

    // Click the trash icon (first icon is edit)
    const deleteIcon = wrapper.find('.delete-icon');
    expect(deleteIcon.exists()).toBe(true);
    await deleteIcon.trigger('click');

    // Verify that alertController.create was called
    expect(alertController.create).toHaveBeenCalled();
    expect(mockAlert.present).toHaveBeenCalled();

    const alertOptions = (alertController.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(alertOptions.buttons).toHaveLength(2);

    const deleteButton = alertOptions.buttons[1];
    expect(deleteButton.role).toBe('destructive');

    const createCallbackUrlSpy = vi.spyOn(wrapper.vm.appStore, 'createCallbackUrl').mockResolvedValue(undefined);
    const getApplicationDetailsSpy = vi.spyOn(wrapper.vm.appStore, 'getApplicationDetails').mockResolvedValue(undefined);

    // Simulate alert confirmation by invoking the configured delete button handler
    await deleteButton.handler();

    await wrapper.vm.$nextTick();
    expect(createCallbackUrlSpy).toHaveBeenCalled();
    expect(getApplicationDetailsSpy).toHaveBeenCalledWith(defaultProps.applicationId);
  });
})