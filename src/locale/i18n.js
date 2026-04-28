import { createI18n } from 'vue-i18n'
import en from './en.js'
import es from './es.js'

const messages = {
  en,
  es,
}

const i18n = createI18n({
  locale: 'en',
  fallbackLocale: 'es',
  globalInjection: true,
  messages,
})

export default i18n