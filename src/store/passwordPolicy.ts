import { defineStore } from 'pinia'
import { fetchRequest } from '@/graphql/requests'
import { LIST_PASSWORD_AUTH_CONFIGS } from '@/graphql/queries/security'
import { useAuthStore } from './auth'

export interface PasswordAuthConfig {
  id: string
  uppercaseLetter: boolean
  lowercaseLetter: boolean
  numbers: boolean
  symbols: boolean
  minLength: number
  maxLength: number
  passwordHistory: number
  passwordHistoryActive: boolean
  lockoutActive: boolean
  lockoutAttempts: number
  lockoutDurationInMins: number
  createdAt: string
  updatedAt: string
}

export interface PasswordValidationResult {
  isValid: boolean
  errors: string[]
  requirements: PasswordRequirement[]
}

export interface PasswordRequirement {
  id: string
  description: string
  isMet: boolean
  required: boolean
}

export const usePasswordPolicyStore = defineStore('passwordPolicy', {
  state: () => ({
    tenantPasswordConfig: null as PasswordAuthConfig | null,
    isLoading: false,
    error: '',
    lastFetchedTenantId: '',
  }),

  getters: {
    hasPasswordConfig: (state) => !!state.tenantPasswordConfig,
    
    getPasswordRequirements: (state) => (password: string = ''): PasswordRequirement[] => {
      if (!state.tenantPasswordConfig) return []
      
      const config = state.tenantPasswordConfig
      const requirements: PasswordRequirement[] = []

      // Length requirements
      requirements.push({
        id: 'minLength',
        description: `At least ${config.minLength} characters`,
        isMet: password.length >= config.minLength,
        required: true
      })

      if (config.maxLength > 0) {
        requirements.push({
          id: 'maxLength',
          description: `No more than ${config.maxLength} characters`,
          isMet: password.length <= config.maxLength,
          required: true
        })
      }

      // Character type requirements
      if (config.uppercaseLetter) {
        requirements.push({
          id: 'uppercase',
          description: 'At least one uppercase letter (A-Z)',
          isMet: /[A-Z]/.test(password),
          required: true
        })
      }

      if (config.lowercaseLetter) {
        requirements.push({
          id: 'lowercase',
          description: 'At least one lowercase letter (a-z)',
          isMet: /[a-z]/.test(password),
          required: true
        })
      }

      if (config.numbers) {
        requirements.push({
          id: 'numbers',
          description: 'At least one number (0-9)',
          isMet: /\d/.test(password),
          required: true
        })
      }

      if (config.symbols) {
        requirements.push({
          id: 'symbols',
          description: 'At least one special character (!@#$%^&*)',
          isMet: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password),
          required: true
        })
      }

      return requirements
    },

    isPasswordValid() {
      return (password: string): boolean => {
        if (!this.tenantPasswordConfig) return false

        const requirements = this.getPasswordRequirements(password)
        return requirements.every((req: PasswordRequirement) => !req.required || req.isMet)
      }
    },

    getValidationResult() {
      return (password: string): PasswordValidationResult => {
        if (!this.tenantPasswordConfig) {
          return {
            isValid: false,
            errors: ['Password policy not loaded'],
            requirements: []
          }
        }

        const requirements = this.getPasswordRequirements(password)
        const unmetRequirements = requirements.filter((req: PasswordRequirement) => req.required && !req.isMet)

        return {
          isValid: unmetRequirements.length === 0,
          errors: unmetRequirements.map((req: PasswordRequirement) => req.description),
          requirements
        }
      }
    }
  },

  actions: {
    async fetchTenantPasswordConfig(tenantId?: string) {
      const authStore = useAuthStore()
      const currentTenantId = tenantId || authStore.getTenantId
      
      if (!currentTenantId) {
        this.error = 'No tenant ID available'
        return
      }

      // Skip fetch if we already have the config for this tenant
      if (this.tenantPasswordConfig && this.lastFetchedTenantId === currentTenantId) {
        return
      }

      try {
        this.isLoading = true
        this.error = ''

        const response = await fetchRequest(LIST_PASSWORD_AUTH_CONFIGS, {
          tenantId: currentTenantId,
          offset: 0,
          limit: 1
        })

        const configs = response.data?.listTenantPasswordAuthConfigs?.items || []
        
        if (configs.length > 0) {
          this.tenantPasswordConfig = configs[0]
          this.lastFetchedTenantId = currentTenantId
        } else {
          // Set default policy if none exists
          this.tenantPasswordConfig = {
            id: 'default',
            uppercaseLetter: true,
            lowercaseLetter: true,
            numbers: true,
            symbols: true,
            minLength: 8,
            maxLength: 128,
            passwordHistory: 0,
            passwordHistoryActive: false,
            lockoutActive: false,
            lockoutAttempts: 0,
            lockoutDurationInMins: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
          this.lastFetchedTenantId = currentTenantId
        }
      } catch (err: any) {
        this.error = err.message || 'Failed to fetch password policy'
        console.error('Error fetching tenant password config:', err)
      } finally {
        this.isLoading = false
      }
    },

    validatePassword(password: string): PasswordValidationResult {
      return this.getValidationResult(password)
    },

    clearConfig() {
      this.tenantPasswordConfig = null
      this.lastFetchedTenantId = ''
      this.error = ''
    }
  }
})
