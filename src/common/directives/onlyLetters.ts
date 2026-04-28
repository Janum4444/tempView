import type { Directive } from 'vue'

const OnlyLettersDirective: Directive<HTMLInputElement> = {
  beforeMount(el: HTMLInputElement) {
    el.addEventListener('input', (e: Event) => {
      const target = e.target as HTMLInputElement
      const clean = target.value.replace(/[^A-Za-z\-']/g, '')

      if (clean !== target.value) {
        target.value = clean
        target.dispatchEvent(new Event('input'))
      }
    })
  },
}

export default OnlyLettersDirective
