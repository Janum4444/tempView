import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import App from '../../src/App.vue'
import { IonicVue } from '@ionic/vue'
import { createRouter, createWebHistory } from 'vue-router'

// Create a simple mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/home',
      component: { template: '<div>Home</div>' },
    },
  ],
})

describe('App.vue', () => {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      {
        path: '/home',
        name: 'Home',
        component: { template: '<div>Home Page</div>' },
      },
    ],
  })
  // Helper function to create a wrapper with the necessary setup
  const createWrapper = () => {
    return mount(App, {
      global: {
        plugins: [router],
      },
    })
  }

  it('renders the component', () => {
    const wrapper = createWrapper()
    expect(wrapper.exists()).toBe(true)
  })
})
