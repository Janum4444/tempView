import { afterAll, afterEach, beforeAll, vi, beforeEach } from 'vitest'
import { mockUser } from '../mocks/mockUser'
import { setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'
import { useAuthStore } from '../../src/store/auth'
import { setupServer } from 'msw/node'
import { handlers } from './mocks/handlers'
import { HttpResponse } from 'msw'
import { config, flushPromises, RouterLinkStub } from '@vue/test-utils'
config.global.mocks = {
  $t: (msg: string) => msg,
  $router: {
    push: vi.fn(),
  },
}
config.global.stubs = {
  RouterLink: RouterLinkStub,
}

global.Response = HttpResponse
global.URL.createObjectURL = vi.fn()
const server = setupServer(...handlers)
beforeAll(async () => {
  server.listen({
    onUnhandledRequest(req) {
      console.error('Found an unhandled %s request to %s', req.method, req.url)
    },
  })
  setActivePinia(createTestingPinia({ stubActions: false, createSpy: vi.fn }))
  // set authstore authenticated_user to mockUser
  const authStore = useAuthStore()
  authStore.authenticated_user = mockUser
})

//  Close server after all tests
afterAll(() => server.close())

// Reset handlers after each test `important for test isolation`
afterEach(() => {
  const authStore = useAuthStore()
  authStore.authenticated_user = mockUser
  server.resetHandlers()
})
