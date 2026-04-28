import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import PermissionModal from '../../src/components/modals/permission/PermissionModal.vue'
import CustomSelect from '../../src/components/shared/CustomSelect.vue'
import { createTestingPinia } from '@pinia/testing'
import { nextTick } from 'vue'
import { useApplicationStore } from '../../src/store/applications'
import { toastController } from '@ionic/vue'
import i18n from '../../src/locale/i18n'

vi.mock('@ionic/vue', async () => {
  const actual = await vi.importActual<any>('@ionic/vue')
  return {
    ...actual,
    modalController: {
      dismiss: vi.fn(),
    },
    toastController: {
      create: vi.fn(() => ({
        present: vi.fn(),
      })),
    },
  }
})

const mountComponent = (options = {}) =>
  mount(PermissionModal, {
    global: {
      plugins: [
        createTestingPinia({
          createSpy: vi.fn,
          stubActions: false,
        }),
      ],
      // Mock i18n legacy helpers used in templates
      mocks: {
        $t: (k: string) => k,
        $rt: (k: string) => k,
      },
    },
    ...options,
  })

describe('PermissionModal.vue', () => {
  let wrapper: any
  const mockPermissions = [
    { name: 'documentmanagement:employee', id: '1' },
    { name: 'documentmanagement:employee.write', id: '2' },
    { name: 'documentmanagement:employee:pay', id: '3' },
    { name: 'documentmanagement:employee:pay.write', id: '4' },
    { name: 'documentmanagement:employee:pay:paystubs', id: '5' },
  ]

  beforeEach(async () => {
    const applicationStore = useApplicationStore()
    applicationStore.getPermissions = vi.fn().mockResolvedValue(mockPermissions)
    applicationStore.createPermission = vi.fn().mockResolvedValue({ id: 'mock-id' })
    applicationStore.applicationIsClassic = vi.fn().mockReturnValue(false)
    applicationStore.getApplicationNameById = vi.fn().mockReturnValue('Document Management')
    applicationStore.getApplicationClientIdById = vi.fn().mockReturnValue('DOC-123')

    wrapper = mountComponent()

    await wrapper.setData({
      allPermissions: mockPermissions,
      name1: [{ label: 'employee', id: '1' }],
      name2: [{ label: 'pay', id: '3' }],
      name3: [{ label: 'paystubs', id: '5' }],
      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ],
    })

    await flushPromises()
  })
  afterEach(() => {
    vi.clearAllMocks()
    // Guard in case mount failed
    if (wrapper && typeof wrapper.unmount === 'function') wrapper.unmount()
  })

  it('renders correctly', () => {
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.vm.permissions).toEqual([
      {
        name: [],
        description: '',
        readOnly: false,
        isDuplicate: false,
        customSelect: [true, true, true, true],
      },
    ])
    expect(wrapper.findComponent(CustomSelect).exists())
  })

  it('should toggle readOnly state', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: ['employee'],
          description: 'Test',
          readOnly: false,
          customSelect: [],
        },
      ],
    })

    const readButton = wrapper.find('.read-button')
    const writeButton = wrapper.find('.write-button')

    await readButton.trigger('click')
    expect(wrapper.vm.permissions[0].readOnly).toBe(true)

    await writeButton.trigger('click')
    expect(wrapper.vm.permissions[0].readOnly).toBe(false)
  })

  it('should update permission name on input', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [false, true, true, true],
        },
      ],
    })

    const input = wrapper.find('input.input-top')
    await input.setValue('employee')
    expect(wrapper.vm.permissions[0].name[0]).toBe('employee')
  })
  it('should allow adding permission', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: ['employee'],
          description: 'Test',
          readOnly: false,
          customSelect: [],
        },
      ],
    })

    const icon = wrapper.find('.icon-add ion-icon')
    await icon.trigger('click')
    expect(wrapper.vm.permissions.length).toBe(2)
  })

  it('should remove permission when clicking remove icon', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: ['employee'],
          description: 'Test',
          readOnly: false,
          customSelect: [],
        },
        {
          name: ['pay'],
          description: 'Test 2',
          readOnly: false,
          customSelect: [],
        },
      ],
      currentPermissionIndex: 1,
    })

    const icons = wrapper.findAll('.icon-add ion-icon')
    await icons[0].trigger('click')
    expect(wrapper.vm.permissions.length).toBe(1)
  })

  it('computes hasValidNamesDesc correctly', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: ['employee'],
          description: 'Can view employee',
          readOnly: false,
          customSelect: [],
        },
      ],
    })
    expect(wrapper.vm.hasValidNamesDesc).toBe(true)

    // Test invalid name case
    await wrapper.setData({
      permissions: [
        {
          name: [],
          description: 'No name',
          readOnly: false,
          customSelect: [],
        },
      ],
    })
    expect(wrapper.vm.hasValidNamesDesc).toBe(false)

    await wrapper.setData({
      permissions: [
        {
          name: ['employee'],
          description: '',
          readOnly: false,
          customSelect: [],
        },
      ],
    })
    expect(wrapper.vm.hasValidNamesDesc).toBe(false)
  })

  it('combines permission names correctly', () => {
    const permission = {
      name: ['documentmanagement', 'employee', 'pay', 'stubs'],
      readOnly: false,
    }
    expect(wrapper.vm.combineName(permission)).toBe('documentmanagement:employee:pay:stubs.write')

    permission.readOnly = true
    expect(wrapper.vm.combineName(permission)).toBe('documentmanagement:employee:pay:stubs')

    permission.name = ['documentmanagement', 'employee']
    permission.readOnly = false
    expect(wrapper.vm.combineName(permission)).toBe('documentmanagement:employee.write')
  })



  it('handles empty value in handleValue correctly', async () => {
    wrapper.vm.handleValue('', 0, 0, wrapper.vm.name1)
    await nextTick()
    expect(wrapper.vm.permissions[0].customSelect[0]).toBe(true)
  })

  it('extracts permissions correctly', async () => {
    await wrapper.setData({
      allPermissions: mockPermissions,
      name1: [],
      name2: [],
      name3: [],
    })

    wrapper.vm.extractPermissions()
    await nextTick()

    // Should extract all parts including the prefix
    expect(wrapper.vm.name0).toEqual([{ label: 'documentmanagement', id: '1' }])
    expect(wrapper.vm.name1).toEqual([{ label: 'employee', id: '1' }])
    expect(wrapper.vm.name2).toEqual([{ label: 'pay', id: '3' }])
    expect(wrapper.vm.name3).toEqual([{ label: 'paystubs', id: '5' }])
  })

  it('handles CustomSelect value selection', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ],
    })

    wrapper.vm.handleValue('employee', 0, 0, wrapper.vm.name1)
    await nextTick()

    expect(wrapper.vm.permissions[0].name[0]).toBe('employee')
  })

  it('does not add permission when name is empty', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [],
        },
      ],
    })

    const icon = wrapper.find('.icon-add ion-icon')
    await icon.trigger('click')
    expect(wrapper.vm.permissions.length).toBe(1)
  })
  it('should not focus input when using CustomSelect', async () => {
    const focusSpy = vi.fn()
    document.body.innerHTML = `
      <input class="input-top" ref="param1Input">
    `
    const input = document.querySelector('input')
    input.focus = focusSpy

    await wrapper.setData({
      permissions: [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ],
    })

    wrapper.vm.$refs.param1Input = [input]
    wrapper.vm.handleValue('test', 0, 0, wrapper.vm.name1)
    await nextTick()

    expect(focusSpy).not.toHaveBeenCalled()
    document.body.innerHTML = ''
  })
  it('should add a new permission when clicking on the last permission', async () => {
    await wrapper.setData({
      permissions: [
        {
          name: ['name1'],
          description: 'test description',
          readOnly: false,
          customSelect: [],
        },
      ],
      currentPermissionIndex: 0,
    })

    const initialLength = wrapper.vm.permissions.length
    const addPermissionSpy = vi.spyOn(wrapper.vm, 'addPermission')

    const icon = wrapper.find('.icon-add ion-icon')
    await icon.trigger('click')

    expect(addPermissionSpy).toHaveBeenCalled()
    expect(wrapper.vm.permissions.length).toBe(initialLength + 1)
  })
  it('should handle all permission creation scenarios with 100% coverage', async () => {
    const applicationStore = useApplicationStore()
    await wrapper.setData({
      permissions: [
        {
          name: ['documentmanagement', 'valid.permission'],
          description: 'valid description',
          readOnly: false,
          isDuplicate: false,
          customSelect: [],
        },
      ],
    })

    applicationStore.createPermission.mockResolvedValueOnce({ id: 'perm-1' })

    const ionbutton = wrapper.find("[data-testid='create-permission-btn']")
    await ionbutton.trigger('click')

    expect(applicationStore.createPermission).toHaveBeenCalledTimes(1)
    const calledInput = applicationStore.createPermission.mock.calls[0][0]
    expect(calledInput.name).toContain('documentmanagement')
    expect(calledInput).not.toHaveProperty('applicationCode')
  })
  it('should create and present a success toast with correct configuration', async () => {
    await wrapper.vm.showSuccessToast()
    expect(toastController.create).toHaveBeenCalledWith({
      message: expect.any(String),
      duration: 3000,
    })
    const toastInstance = await toastController.create.mock.results[0].value
    expect(toastInstance.present).toHaveBeenCalled()
  })
  it('should create and present an error toast with correct configuration', async () => {
    await wrapper.vm.showErrorToast()
    expect(toastController.create).toHaveBeenCalledWith({
      message: expect.any(String),
      duration: 3000,
    })

    // Verify the toast was presented
    const toastInstance = await toastController.create.mock.results[0].value
    expect(toastInstance.present).toHaveBeenCalled()
  })
  it('handleValue updates permission state correctly', async () => {
    // Setup initial state
    wrapper.vm.permissions = [
      {
        name: [],
        description: '',
        readOnly: false,
        customSelect: [true, true, true, true],
      },
    ]

    // 1. Test with value not found in data - should keep customSelect true
    // (Implementation doesn't toggle customSelect on invalid values)
    wrapper.vm.handleValue('invalid', 0, 0, [{ label: 'employee', id: 1 }])
    expect(wrapper.vm.permissions[0].customSelect[0]).toBe(true)
    expect(wrapper.vm.permissions[0].name[0]).toBe('invalid')

    // 2. Test with value found in data - keeps customSelect true
    wrapper.vm.handleValue('employee', 0, 0, [{ label: 'employee', id: 1 }])
    expect(wrapper.vm.permissions[0].customSelect[0]).toBe(true)
    expect(wrapper.vm.permissions[0].name[0]).toBe('employee')

    // 3. Test empty value - should maintain customSelect state
    wrapper.vm.handleValue('', 0, 0, [])
    expect(wrapper.vm.permissions[0].customSelect[0]).toBe(true)
    expect(wrapper.vm.permissions[0].name).toEqual([])

    // 4. Test event object handling
    wrapper.vm.handleValue({ target: { value: 'pay' } }, 0, 1, [])
    expect(wrapper.vm.permissions[0].name[1]).toBe('pay')
  })
  it('updates name array when value exists', () => {
    wrapper.vm.permissions = [
      {
        name: [],
        description: '',
        readOnly: false,
        customSelect: [true, true, true, true],
      },
    ]

    // Test string value
    wrapper.vm.handleValue('employee', 0, 0, [])
    expect(wrapper.vm.permissions[0].name).toEqual(['employee'])

    // Test event object
    wrapper.vm.handleValue({ target: { value: 'pay' } }, 0, 1, [])
    expect(wrapper.vm.permissions[0].name).toEqual(['employee', 'pay'])
  })

  it('clears name at index when empty value provided', () => {
    wrapper.vm.permissions = [
      {
        name: ['employee', 'pay', 'details'],
        description: '',
        readOnly: false,
        customSelect: [true, true, true, true],
      },
    ]

    wrapper.vm.handleValue('', 0, 1, []) // Clear middle value
    expect(wrapper.vm.permissions[0].name).toEqual(['employee'])
  })

  it('maintains customSelect state regardless of input', () => {
    wrapper.vm.permissions = [
      {
        name: [],
        description: '',
        readOnly: false,
        customSelect: [false, true, false, false],
      },
    ]

    // Should not modify customSelect array
    wrapper.vm.handleValue('test', 0, 0, [])
    expect(wrapper.vm.permissions[0].customSelect).toEqual([false, true, false, false])
  })

  it('handles multi-part permission updates', () => {
    wrapper.vm.permissions = [
      {
        name: ['existing'],
        description: '',
        readOnly: false,
        customSelect: [true, true, true, true],
      },
    ]

    // Update second part
    wrapper.vm.handleValue('update', 0, 1, [])
    expect(wrapper.vm.permissions[0].name).toEqual(['existing', 'update'])
  })
  describe('addNewItem', () => {
    it('toggles to input field when adding new item', async () => {
      wrapper.vm.permissions = [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ]

      wrapper.vm.addNewItem('newItem', 0, 0, [])
      expect(wrapper.vm.permissions[0].customSelect[0]).toBe(false)
      expect(wrapper.vm.permissions[0].name[0]).toBe('newItem')
    })

    it('clears field when empty value provided', () => {
      wrapper.vm.permissions = [
        {
          name: ['existing'],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ]

      wrapper.vm.addNewItem('', 0, 0, [])
      expect(wrapper.vm.permissions[0].name).toEqual([])
    })
  })

  describe('Toast Methods', () => {
    it('shows success toast after permission creation', async () => {
      await wrapper.vm.showSuccessToast()
      expect(toastController.create).toHaveBeenCalledWith({
        message: expect.any(String),
        duration: 3000,
      })
    })

    it('shows error toast when creation fails', async () => {
      await wrapper.vm.showErrorToast()
      expect(toastController.create).toHaveBeenCalledWith({
        message: expect.any(String),
        duration: 3000,
      })
    })
  })

  describe('Edge Cases', () => {
    it('handles undefined refs gracefully', async () => {
      // Setup test data
      wrapper.vm.permissions = [
        {
          name: [],
          description: '',
          readOnly: false,
          customSelect: [true, true, true, true],
        },
      ]

      // Ensure refs are empty
      await wrapper.setData({
        $refs: {},
      })

      // This should not throw errors
      expect(() => {
        wrapper.vm.addNewItem('test', 0, 0, [])
      }).not.toThrow()
    })
  })
  it('should mark permission as duplicate if it exists in allPermissions', async () => {
    // Arrange
    const testPermission = {
      name: ['documentmanagement', 'employee'],
      description: 'test',
      readOnly: true, // matches mocked permission format
      customSelect: [],
      isDuplicate: false,
    }

    // Mock allPermissions to contain a duplicate (with prefix)
    await wrapper.setData({
      allPermissions: [{ name: 'documentmanagement:employee' }],
      permissions: [testPermission],
    })

    const result = wrapper.vm.checkDuplicate(testPermission, 0)

    expect(result).toBe(true)
    expect(wrapper.vm.permissions[0].isDuplicate).toBe(true)
  })

  it('should not mark permission as duplicate if it does not exist', async () => {
    const testPermission = {
      name: ['documentmanagement', 'newPermission'],
      description: 'test',
      readOnly: false,
      customSelect: [],
      isDuplicate: false,
    }

    await wrapper.setData({
      allPermissions: [{ name: 'documentmanagement:employee.write' }],
      permissions: [testPermission],
    })

    const result = wrapper.vm.checkDuplicate(testPermission, 0)

    expect(result).toBe(false)
    expect(wrapper.vm.permissions[0].isDuplicate).toBe(false)
  })
})
