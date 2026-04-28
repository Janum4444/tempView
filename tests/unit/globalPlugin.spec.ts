import { createApp, nextTick } from 'vue'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import globalPlugin from '../../src/utils/globalPlugin'
import { flushPromises } from '@vue/test-utils'

describe('globalPlugin', () => {
  let app
  let container

  beforeEach(() => {
    // Setup a fresh Vue app instance for each test
    app = createApp({})

    // Install the plugin
    app.use(globalPlugin)

    // Create a container for mounting components
    container = document.createElement('div')
    container.id = 'app-container'
    document.body.appendChild(container)
  })

  afterEach(() => {
    // Clean up after each test
    document.body.removeChild(container)
  })

  describe('click-outside directive', () => {
    it('should register the click-outside directive', () => {
      // Check if the directive is registered
      expect(app._context.directives['click-outside']).toBeDefined()
    })

    it('should call handler when clicking outside element', async () => {
      const handler = vi.fn()

      // Create a test component
      const TestComponent = {
        template: `
          <div>
            <div id="inside-element" v-click-outside="handler">Inside Element</div>
            <div id="outside-element">Outside Element</div>
          </div>
        `,
        setup() {
          return { handler }
        },
      }

      // Mount the component
      app.component('TestComponent', TestComponent)
      container.innerHTML = '<test-component></test-component>'
      app.mount('#app-container')

      await nextTick()

      // Get references to inside and outside elements
      const insideElement = document.getElementById('inside-element')
      const outsideElement = document.getElementById('outside-element')

      // Simulate click inside the element
      insideElement.dispatchEvent(new Event('click', { bubbles: true }))
      await nextTick()

      // Handler should not be called
      expect(handler).not.toHaveBeenCalled()

      // Simulate click outside the element
      outsideElement.dispatchEvent(new Event('click', { bubbles: true }))
      await nextTick()

      // Handler should be called
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('should call handler when clicking on document.body', async () => {
      const handler = vi.fn()

      // Create a test component
      const TestComponent = {
        template: `
          <div id="inside-element" v-click-outside="handler">Inside Element</div>
        `,
        setup() {
          return { handler }
        },
      }

      // Mount the component
      app.component('TestComponent', TestComponent)
      container.innerHTML = '<test-component></test-component>'
      app.mount('#app-container')

      await nextTick()

      // Simulate click on document body
      document.body.dispatchEvent(new Event('click', { bubbles: true }))
      await nextTick()

      // Handler should be called
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('should handle touchstart events', async () => {
      const handler = vi.fn()

      // Create a test component
      const TestComponent = {
        template: `
          <div>
            <div id="inside-element" v-click-outside="handler">Inside Element</div>
            <div id="outside-element">Outside Element</div>
          </div>
        `,
        setup() {
          return { handler }
        },
      }

      // Mount the component
      app.component('TestComponent', TestComponent)
      container.innerHTML = '<test-component></test-component>'
      app.mount('#app-container')

      await nextTick()

      // Get reference to outside element
      const outsideElement = document.getElementById('outside-element')

      // Ensure outsideElement exists before dispatching event
      if (outsideElement) {
        // Simulate touchstart event on outside element
        outsideElement.dispatchEvent(new Event('touchstart', { bubbles: true }))
      } else {
        throw new Error('Outside element not found')
      }
      await nextTick()

      // Handler should be called
      expect(handler).toHaveBeenCalledTimes(1)
    })
  })
})
