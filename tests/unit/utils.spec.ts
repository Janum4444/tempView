import { describe, it, expect, vi, beforeEach } from 'vitest'
import { formatDate, enterAnimation, leaveAnimation } from '../../src/utils/utils'
import { createAnimation } from '@ionic/vue'

// Mock the Ionic animation module
vi.mock('@ionic/vue', () => ({
  createAnimation: vi.fn(),
}))

describe('Utils Functions', () => {
  describe('formatDate', () => {
    it('formats a date string correctly', () => {
      const testDate = '2023-05-15T14:30:00Z'
      const formattedDate = formatDate(testDate)
      expect(formattedDate).toBe('05/15/2023')
    })

    it('handles date objects with different months correctly', () => {
      // Test different months
      expect(formatDate('2023-01-15T14:30:00Z')).toBe('01/15/2023')
      expect(formatDate('2023-12-15T14:30:00Z')).toBe('12/15/2023')
    })

    it('handles single-digit dates and months with leading zeros', () => {
      expect(formatDate('2023-01-05T14:30:00Z')).toBe('01/05/2023')
    })

    it('uses current date when no date is provided', () => {
      // Mock the Date constructor
      const realDate = Date
      const mockDate = new Date(2023, 2, 15) // March 15, 2023
      global.Date = class extends Date {
        constructor() {
          super()
          return mockDate
        }
      } as any

      const result = formatDate()
      // We're using UTC in the function so need to account for that in expectations
      expect(result).toBe('03/15/2023')

      // Restore the original Date
      global.Date = realDate
    })

    it('handles different date formats', () => {
      expect(formatDate('2023/06/20')).toBe('06/20/2023')
      expect(formatDate('June 20, 2023')).toBe('06/20/2023')
    })
  })

  describe('Animation Functions', () => {
    // Setup for animation tests
    let mockAddElement: any
    let mockFromTo: any
    let mockKeyframes: any
    let mockEasing: any
    let mockDuration: any
    let mockAddAnimation: any
    let mockDirection: any
    let mockAnimation: any

    beforeEach(() => {
      // Reset all mocks
      vi.resetAllMocks()

      // Create mock animation chain
      mockDirection = vi.fn()
      mockAddAnimation = vi.fn()
      mockDuration = vi.fn()
      mockEasing = vi.fn()
      mockKeyframes = vi.fn()
      mockFromTo = vi.fn()
      mockAddElement = vi.fn()

      // Set up the mock chain
      mockDirection.mockReturnThis()
      mockAddAnimation.mockReturnThis()
      mockDuration.mockReturnThis()
      mockEasing.mockReturnThis()
      mockKeyframes.mockReturnThis()
      mockFromTo.mockReturnThis()
      mockAddElement.mockReturnThis()

      // Create the full animation mock
      mockAnimation = {
        addElement: mockAddElement,
        fromTo: mockFromTo,
        keyframes: mockKeyframes,
        easing: mockEasing,
        duration: mockDuration,
        addAnimation: mockAddAnimation,
        direction: mockDirection,
      }

      // Mock createAnimation to return our chain
      vi.mocked(createAnimation).mockReturnValue(mockAnimation as any)
    })

    describe('enterAnimation', () => {
      it('creates animation with correct elements and properties', () => {
        // Create mock HTML elements
        const mockBackdrop = document.createElement('div')
        const mockWrapper = document.createElement('div')
        mockWrapper.classList.add('modal-wrapper')

        // Create mock shadowRoot
        const mockShadowRoot = {
          querySelector: vi.fn().mockImplementation((selector) => {
            if (selector === 'ion-backdrop') return mockBackdrop
            if (selector === '.modal-wrapper') return mockWrapper
            return null
          }),
        }

        // Create mock base element
        const mockBaseEl = {
          shadowRoot: mockShadowRoot,
        } as unknown as HTMLElement

        // Call the function
        enterAnimation(mockBaseEl)

        // Check createAnimation was called
        expect(createAnimation).toHaveBeenCalled()

        // Check addElement was called for backdrop
        expect(mockAddElement).toHaveBeenCalledWith(mockBaseEl)

        // Check duration
        expect(mockDuration).toHaveBeenCalledWith(500)

        // Check easing
        expect(mockEasing).toHaveBeenCalledWith('ease-out')
      })
    })

    describe('leaveAnimation', () => {
      it('calls enterAnimation and sets direction to reverse', () => {
        // Create mock base element
        const mockBaseEl = {
          shadowRoot: {
            querySelector: vi
              .fn()
              .mockImplementation(() => document.createElement('div')),
          },
        } as unknown as HTMLElement

        // Call the function
        leaveAnimation(mockBaseEl)

        // Check direction was set to reverse
        expect(mockDirection).toHaveBeenCalledWith('reverse')
      })
    })
  })
})
