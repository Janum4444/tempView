export default {
  mounted(el, binding) {
    createTooltip(el, binding.value)
  },
  updated(el, binding) {
    if (binding.value !== binding.oldValue) {
      removeTooltip(el)
      createTooltip(el, binding.value)
    }
  },
  unmounted(el) {
    removeTooltip(el)
  },
}

function createTooltip(el, text) {
  if (!text) return

  const tooltip = document.createElement('div')
  tooltip.innerText = text

  Object.assign(tooltip.style, {
    position: 'absolute',
    background: '#333',
    color: '#fff',
    padding: '6px 10px',
    borderRadius: '4px',
    fontSize: '12px',
    whiteSpace: 'nowrap',
    zIndex: '9999',
    opacity: '0',
    transition: 'opacity 0.2s',
    pointerEvents: 'none',
  })

  document.body.appendChild(tooltip)

  const show = () => {
    const rect = el.getBoundingClientRect()
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8 + window.scrollY}px`
    tooltip.style.left = `${
      rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + window.scrollX
    }px`
    tooltip.style.opacity = '1'
  }

  const hide = () => {
    tooltip.style.opacity = '0'
  }

  el.addEventListener('mouseenter', show)
  el.addEventListener('mouseleave', hide)

  el._tooltipData = { tooltip, show, hide }
}

function removeTooltip(el) {
  const data = el._tooltipData
  if (!data) return

  el.removeEventListener('mouseenter', data.show)
  el.removeEventListener('mouseleave', data.hide)
  data.tooltip.remove()
  delete el._tooltipData
}
