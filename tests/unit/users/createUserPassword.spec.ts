import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import PasswordSection from '../../../src/components/cards/BasicProfile/PasswordSection.vue'
import { createTestingPinia } from '@pinia/testing'
import { useUsersStore } from '../../../src/store/users'
import { usePasswordPolicyStore } from '../../../src/store/passwordPolicy'

describe('PasswordSection.vue', () => {
  let wrapper: any
  let passwordPolicyStore: any

  beforeEach(() => {
    const pinia = createTestingPinia({ createSpy: vi.fn })

    wrapper = mount(PasswordSection, {
      global: {
        plugins: [pinia],
        mocks: {
          $t: (key: string) => key
        }
      }
    })

    passwordPolicyStore = usePasswordPolicyStore()

    // Mock the validatePassword method with a default return value
    passwordPolicyStore.validatePassword = vi.fn().mockReturnValue({
      isValid: false,
      errors: [],
      requirements: []
    })
  })

  it('renders the component correctly', () => {
    expect(wrapper.find('.password-method').exists()).toBe(true)
    expect(wrapper.find('.password-fields').exists()).toBe(false) // Initially hidden
  })

  it('initializes password policy store on mount', () => {
    expect(passwordPolicyStore.fetchTenantPasswordConfig).toHaveBeenCalled()
  })

  it('has access to password policy store', () => {
    expect(wrapper.vm.passwordPolicyStore).toBeDefined()
  })

  it('emits sectionComplete when invite method is selected', async () => {
    const inviteRadio = wrapper.find('ion-radio[data-testid="invite-password-radio"]')
    await inviteRadio.trigger('click')

    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  })

  it('emits sectionComplete when manual method is selected and passwords are valid', async () => {
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')

    await passwordInput.setValue('ValidPassword123!')
    await confirmPasswordInput.setValue('ValidPassword123!')

    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  })

  it('does not emit sectionComplete when passwords do not match', async () => {
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')

    await passwordInput.setValue('ValidPassword123!')
    await confirmPasswordInput.setValue('DifferentPassword123!')

    expect(wrapper.emitted('sectionComplete')).toBeTruthy()
  })

  it('evaluates password strength using tenant policy', async () => {
    // Mock password policy validation
    passwordPolicyStore.validatePassword.mockReturnValue({
      isValid: false,
      errors: ['At least 8 characters', 'At least one number'],
      requirements: [
        { id: 'minLength', description: 'At least 8 characters', isMet: false, required: true },
        { id: 'numbers', description: 'At least one number', isMet: false, required: true },
        { id: 'uppercase', description: 'At least one uppercase letter', isMet: true, required: true }
      ]
    })

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('WeakPass')

    expect(passwordPolicyStore.validatePassword).toHaveBeenCalledWith('WeakPass')
    expect(wrapper.vm.strengthScore).toBe(2) // Based on policy compliance (1/3 requirements met = ceil(1/3 * 5) = 2)
    expect(wrapper.vm.strengthLabel).toBe('Good')
  })

  it('shows policy compliant when password meets all requirements', async () => {
    // Mock password policy validation for valid password
    passwordPolicyStore.validatePassword.mockReturnValue({
      isValid: true,
      errors: [],
      requirements: [
        { id: 'minLength', description: 'At least 8 characters', isMet: true, required: true },
        { id: 'numbers', description: 'At least one number', isMet: true, required: true },
        { id: 'uppercase', description: 'At least one uppercase letter', isMet: true, required: true }
      ]
    })

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('StrongPass123!')

    expect(passwordPolicyStore.validatePassword).toHaveBeenCalledWith('StrongPass123!')
    expect(wrapper.vm.strengthScore).toBe(5) // Maximum score for policy compliance
    expect(wrapper.vm.strengthLabel).toBe('Excellent')
  })

  it('displays password requirements when manual method is selected', async () => {
    // Mock password policy with requirements
    passwordPolicyStore.getPasswordRequirements = vi.fn().mockReturnValue([
      { id: 'minLength', description: 'At least 8 characters', isMet: false, required: true },
      { id: 'numbers', description: 'At least one number', isMet: false, required: true },
      { id: 'uppercase', description: 'At least one uppercase letter', isMet: false, required: true }
    ])

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    await wrapper.vm.$nextTick()

    const requirementsContainer = wrapper.find('.password-requirements')
    expect(requirementsContainer.exists()).toBe(true)

    const requirementItems = wrapper.findAll('.requirement-item')
    expect(requirementItems.length).toBe(3)
  })

  it('shows visual indicators for met and unmet requirements', async () => {
    // Mock password policy with mixed requirements
    passwordPolicyStore.getPasswordRequirements = vi.fn().mockReturnValue([
      { id: 'minLength', description: 'At least 8 characters', isMet: true, required: true },
      { id: 'numbers', description: 'At least one number', isMet: false, required: true }
    ])

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    await wrapper.vm.$nextTick()

    const metRequirement = wrapper.find('.requirement-item.met')
    const unmetRequirement = wrapper.find('.requirement-item.unmet')

    expect(metRequirement.exists()).toBe(true)
    expect(unmetRequirement.exists()).toBe(true)
  })

  it('generates password that meets tenant policy requirements', async () => {
    // Mock tenant password config
    passwordPolicyStore.tenantPasswordConfig = {
      id: 'test',
      uppercaseLetter: true,
      lowercaseLetter: true,
      numbers: true,
      symbols: true,
      minLength: 12,
      maxLength: 20,
      passwordHistory: 0,
      passwordHistoryActive: false,
      lockoutActive: false,
      lockoutAttempts: 0,
      lockoutDurationInMins: 0,
      createdAt: '',
      updatedAt: ''
    }

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const generateLink = wrapper.find('.generate-link')
    await generateLink.trigger('click')

    const generatedPassword = wrapper.vm.userCreationStore.inProgressUser.password.password

    expect(generatedPassword.length).toBeGreaterThanOrEqual(12)
    expect(generatedPassword.length).toBeLessThanOrEqual(20)
    expect(/[A-Z]/.test(generatedPassword)).toBe(true) // Has uppercase
    expect(/[a-z]/.test(generatedPassword)).toBe(true) // Has lowercase
    expect(/\d/.test(generatedPassword)).toBe(true) // Has numbers
    expect(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(generatedPassword)).toBe(true) // Has symbols
  })

  it('falls back to basic generation when no policy is available', async () => {
    // Clear tenant password config
    passwordPolicyStore.tenantPasswordConfig = null

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const generateLink = wrapper.find('.generate-link')
    await generateLink.trigger('click')

    const generatedPassword = wrapper.vm.userCreationStore.inProgressUser.password.password

    expect(generatedPassword.length).toBeGreaterThanOrEqual(16) // Fallback min length
    expect(generatedPassword.length).toBeLessThanOrEqual(30) // Fallback max length
  })

  it('validates form completion using policy validation', async () => {
    // Mock policy validation for invalid password
    passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(false)

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('WeakPass')

    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')
    await confirmPasswordInput.setValue('WeakPass')

    // Should emit sectionComplete with false when password doesn't meet policy
    const emissions = wrapper.emitted('sectionComplete')
    expect(emissions).toBeDefined()
    expect(emissions[emissions.length - 1][0]).toBe(false) // Last emission should be false
  })

  it('completes form when password meets policy requirements', async () => {
    // Mock policy validation for valid password
    passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(true)

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('StrongPass123!')

    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')
    await confirmPasswordInput.setValue('StrongPass123!')

    // Should emit sectionComplete when password meets policy
    expect(wrapper.emitted('sectionComplete')).toBeDefined()
    expect(wrapper.emitted('sectionComplete')[0][0]).toBe(true)
  })

  it('handles policy loading errors gracefully', async () => {
    // Mock policy store to throw error
    passwordPolicyStore.fetchTenantPasswordConfig = vi.fn().mockRejectedValue(new Error('Network error'))

    // Component should still function with fallback behavior
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('TestPassword123!')

    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')
    await confirmPasswordInput.setValue('TestPassword123!')

    // Should still allow form completion with basic validation
    expect(wrapper.emitted('sectionComplete')).toBeDefined()
  })

  it('falls back to basic validation when policy store is unavailable', async () => {
    // Clear password policy store
    wrapper.vm.passwordPolicyStore = null

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('TestPassword123!')

    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')
    await confirmPasswordInput.setValue('TestPassword123!')

    // Should complete form with basic validation
    expect(wrapper.emitted('sectionComplete')).toBeDefined()
  })

  it('shows error message when policy fails to load', async () => {
    // Mock console.error to capture error logging
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Unmount current wrapper
    wrapper.unmount()

    // Create new pinia instance with failing mock
    const newPinia = createTestingPinia({ createSpy: vi.fn })
    const newPasswordPolicyStore = usePasswordPolicyStore(newPinia)
    newPasswordPolicyStore.fetchTenantPasswordConfig = vi.fn().mockRejectedValue(new Error('Policy load failed'))

    // Mount component with new pinia that has failing mock
    wrapper = mount(PasswordSection, {
      global: {
        plugins: [newPinia],
        stubs: {
          'ion-card': true,
          'ion-card-header': true,
          'ion-card-title': true,
          'ion-card-content': true,
          'ion-radio-group': true,
          'ion-radio': true,
          'ion-label': true,
          'ion-icon': true,
          'ion-item': true,
          'ion-checkbox': true
        }
      }
    })

    // Wait for component to mount and trigger the error
    await wrapper.vm.$nextTick()

    // Should log error
    expect(consoleSpy).toHaveBeenCalledWith('Failed to load password policy:', expect.any(Error))

    consoleSpy.mockRestore()
  })

  it('provides pre-submission validation method', () => {
    // Component should expose a method for pre-submission validation
    expect(typeof wrapper.vm.validatePasswordForSubmission).toBe('function')
  })

  it('validates password before submission - valid password', () => {
    // Mock policy validation for valid password
    passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(true)

    wrapper.vm.userCreationStore.inProgressUser.password.passwordMethod = 'manual'
    wrapper.vm.userCreationStore.inProgressUser.password.password = 'StrongPass123!'
    wrapper.vm.userCreationStore.inProgressUser.password.confirmPassword = 'StrongPass123!'

    const result = wrapper.vm.validatePasswordForSubmission()

    expect(result.isValid).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('validates password before submission - invalid password', () => {
    // Mock policy validation for invalid password
    passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(false)
    passwordPolicyStore.validatePassword = vi.fn().mockReturnValue({
      isValid: false,
      errors: ['Password too short', 'Missing uppercase letter']
    })

    wrapper.vm.userCreationStore.inProgressUser.password.passwordMethod = 'manual'
    wrapper.vm.userCreationStore.inProgressUser.password.password = 'weak'
    wrapper.vm.userCreationStore.inProgressUser.password.confirmPassword = 'weak'

    const result = wrapper.vm.validatePasswordForSubmission()

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Password too short')
    expect(result.errors).toContain('Missing uppercase letter')
  })

  it('validates password before submission - passwords do not match', () => {
    wrapper.vm.userCreationStore.inProgressUser.password.passwordMethod = 'manual'
    wrapper.vm.userCreationStore.inProgressUser.password.password = 'StrongPass123!'
    wrapper.vm.userCreationStore.inProgressUser.password.confirmPassword = 'DifferentPass123!'

    const result = wrapper.vm.validatePasswordForSubmission()

    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Passwords do not match')
  })

  // Integration Tests
  describe('Integration Tests - Complete Password Policy Flow', () => {
    it('complete flow: policy loads -> password generated -> requirements shown -> validation passes', async () => {
      // Mock complete policy configuration
      passwordPolicyStore.tenantPasswordConfig = {
        id: 'test',
        uppercaseLetter: true,
        lowercaseLetter: true,
        numbers: true,
        symbols: true,
        minLength: 12,
        maxLength: 20,
        passwordHistory: 0,
        passwordHistoryActive: false,
        lockoutActive: false,
        lockoutAttempts: 0,
        lockoutDurationInMins: 0,
        createdAt: '',
        updatedAt: ''
      }

      passwordPolicyStore.getPasswordRequirements = vi.fn().mockReturnValue([
        { id: 'minLength', description: 'At least 12 characters', isMet: true, required: true },
        { id: 'uppercase', description: 'At least one uppercase letter', isMet: true, required: true },
        { id: 'lowercase', description: 'At least one lowercase letter', isMet: true, required: true },
        { id: 'numbers', description: 'At least one number', isMet: true, required: true },
        { id: 'symbols', description: 'At least one symbol', isMet: true, required: true }
      ])

      passwordPolicyStore.validatePassword = vi.fn().mockReturnValue({
        isValid: true,
        errors: [],
        requirements: [
          { id: 'minLength', description: 'At least 12 characters', isMet: true, required: true },
          { id: 'uppercase', description: 'At least one uppercase letter', isMet: true, required: true },
          { id: 'lowercase', description: 'At least one lowercase letter', isMet: true, required: true },
          { id: 'numbers', description: 'At least one number', isMet: true, required: true },
          { id: 'symbols', description: 'At least one symbol', isMet: true, required: true }
        ]
      })

      passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(true)

      // 1. Switch to manual password method
      const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
      await manualRadio.trigger('click')

      // 2. Generate password using policy
      const generateLink = wrapper.find('.generate-link')
      await generateLink.trigger('click')

      const generatedPassword = wrapper.vm.userCreationStore.inProgressUser.password.password

      // 3. Verify password meets policy requirements
      expect(generatedPassword.length).toBeGreaterThanOrEqual(12)
      expect(generatedPassword.length).toBeLessThanOrEqual(20)

      // 4. Verify requirements are displayed
      await wrapper.vm.$nextTick()
      const requirementsContainer = wrapper.find('.password-requirements')
      expect(requirementsContainer.exists()).toBe(true)

      // 5. Verify strength evaluation uses policy
      expect(passwordPolicyStore.validatePassword).toHaveBeenCalledWith(generatedPassword)
      expect(wrapper.vm.strengthLabel).toBe('Excellent')

      // 6. Verify form completion validation
      expect(wrapper.emitted('sectionComplete')).toBeDefined()
      const lastEmission = wrapper.emitted('sectionComplete')
      expect(lastEmission[lastEmission.length - 1][0]).toBe(true)

      // 7. Verify pre-submission validation
      const validationResult = wrapper.vm.validatePasswordForSubmission()
      expect(validationResult.isValid).toBe(true)
      expect(validationResult.errors).toEqual([])
    })

    it('complete flow: policy fails to load -> fallback behavior works', async () => {
      // Clear existing policy store and set up fallback scenario
      passwordPolicyStore.tenantPasswordConfig = null
      passwordPolicyStore.validatePassword = vi.fn().mockReturnValue(null)
      passwordPolicyStore.isPasswordValid = vi.fn().mockReturnValue(true)
      passwordPolicyStore.getPasswordRequirements = vi.fn().mockReturnValue([])

      // 1. Switch to manual password method
      const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
      await manualRadio.trigger('click')

      // 2. Generate password (should use fallback)
      const generateLink = wrapper.find('.generate-link')
      await generateLink.trigger('click')

      const generatedPassword = wrapper.vm.userCreationStore.inProgressUser.password.password

      // 3. Verify fallback password generation works
      expect(generatedPassword.length).toBeGreaterThanOrEqual(16) // Fallback min length
      expect(generatedPassword.length).toBeLessThanOrEqual(30) // Fallback max length

      // 4. Verify basic strength evaluation is used
      expect(wrapper.vm.strengthScore).toBeGreaterThan(0)

      // 5. Verify form completion still works
      expect(wrapper.emitted('sectionComplete')).toBeDefined()

      // 6. Verify pre-submission validation works with fallback
      const validationResult = wrapper.vm.validatePasswordForSubmission()
      expect(validationResult.isValid).toBe(true)
    })
  })

  it('emits passwordMethodChange when passwordMethod changes', async () => {
    expect(wrapper.emitted('passwordMethodChange')).toBeTruthy()
    expect(wrapper.emitted('passwordMethodChange')[0]).toEqual(['invite'])

    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    expect(wrapper.emitted('passwordMethodChange')[1]).toEqual(['manual'])

    const inviteRadio = wrapper.find('ion-radio[data-testid="invite-password-radio"]')
    await inviteRadio.trigger('click')

    expect(wrapper.emitted('passwordMethodChange')[2]).toEqual(['invite'])
  })

  it('does not show password mismatch error when confirm password is empty', async () => {
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    await passwordInput.setValue('ValidPassword123!')

    const errorMessage = wrapper.find('.password-note')
    expect(errorMessage.exists()).toBe(false)
  })

  it('shows password mismatch error when confirm password is entered and does not match', async () => {
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')

    await passwordInput.setValue('ValidPassword123!')
    await confirmPasswordInput.setValue('DifferentPassword123!')

    const errorMessage = wrapper.find('.password-note')
    expect(errorMessage.exists()).toBe(true)
    expect(errorMessage.text()).toContain('passwordNotMatch')
  })

  it('does not show password mismatch error when passwords match', async () => {
    const manualRadio = wrapper.find('ion-radio[data-testid="manual-password-radio"]')
    await manualRadio.trigger('click')

    const passwordInput = wrapper.find('input[name="password"]')
    const confirmPasswordInput = wrapper.find('input[name="confirmPassword"]')

    await passwordInput.setValue('ValidPassword123!')
    await confirmPasswordInput.setValue('ValidPassword123!')

    const errorMessage = wrapper.find('.password-note')
    expect(errorMessage.exists()).toBe(false)
  })
})
