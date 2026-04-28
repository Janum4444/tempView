import { createApp, markRaw } from 'vue'
import App from './App.vue'
import router from './router'

import { IonicVue } from '@ionic/vue'
import { createPinia } from 'pinia'
import { initializeAPM } from './observability/apm'
import { createPersistedState } from 'pinia-plugin-persistedstate'
import i18n from './locale/i18n.js'
import TooltipDirective from './common/directives/v-tooltip.js'
import globalPlugin from './utils/globalPlugin'

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css'

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/float-elements.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/text-transformation.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* @import '@ionic/vue/css/palettes/dark.always.css'; */
/* @import '@ionic/vue/css/palettes/dark.class.css'; */
/*import '@ionic/vue/css/palettes/dark.system.css'; */

/* Theme variables */
import './theme/variables.scss'
import '@/assets/css/global.scss'
import OnlyLettersDirective from './common/directives/onlyLetters'
const pinia = createPinia()
pinia.use(
  createPersistedState({
    key: (id) => `__asure__identity__management__${id}`,
    storage: sessionStorage,
  })
)
pinia.use(({ store }) => {
  store.router = markRaw(router)
})

const app = createApp(App)
  .use(IonicVue, {
    mode: 'md',
    platform: {
      desktop: (win: Window) => {
        const isMobile = /Android|webOS|iPhone|iPad|iPod/i.test(win.navigator.userAgent)
        return !isMobile
      },
      mobile: (win: Window) => {
        return /Android|webOS|iPhone|iPad|iPod/i.test(win.navigator.userAgent)
      },
      mobileweb: (win: Window) => {
        return /Android|webOS|iPhone|iPad|iPod/i.test(win.navigator.userAgent)
      },
    },
  })
  .use(pinia)
  .use(router)
  .use(i18n)
  .use(globalPlugin)
app.directive('tooltip', TooltipDirective)
app.directive('only-letters', OnlyLettersDirective)

// Save the original fetch function
const originalFetch = window.fetch

// Create a new fetch function that includes credentials
const customFetch = (url: any, options = {}) => {
  // Ensure options is an object
  // if URL is has VITE_APP_ASURE_IDENTITY_DOMAIN or VITE_APP_DOMAIN_API_URL as part of the URL, add credentials
  if (
    url.includes(import.meta.env.VITE_APP_ASURE_IDENTITY_DOMAIN) ||
    url.includes(import.meta.env.VITE_APP_DOMAIN_API_URL)
  ) {
    options = {
      ...options,
      credentials: 'include', // Always include credentials
    }
  }

  // Call the original fetch function with the modified options
  return originalFetch(url, options)
}

// Override the global fetch function
window.fetch = customFetch

const loadSharedUi = async () => {
  if (
    !document.querySelector(
      `script[src="${import.meta.env.VITE_APP_SHARED_UI_URL}/asure-shared-ui.es.js"]`
    )
  ) {
    const script = document.createElement('script')
    script.type = 'module'
    script.src = `${import.meta.env.VITE_APP_SHARED_UI_URL}/asure-shared-ui.es.js`
    document.head.appendChild(script)
    return new Promise((resolve) => {
      script.onload = () => resolve(true)
    })
  }
}
router.isReady().then(async () => {
  // Initialize APM
  initializeAPM()
  await loadSharedUi()
  app.mount('#app')
})
