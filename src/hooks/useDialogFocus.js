import { useEffect } from 'react'

/**
 * Keyboard behaviour for a dialog: focus moves into it when it opens, Tab
 * stays inside it, Escape closes it, and focus goes back where it came from.
 * The first element marked data-dialog-initial takes focus, otherwise the first
 * focusable one does.
 */
export function useDialogFocus(containerRef, onClose) {
  useEffect(() => {
    const node = containerRef.current
    if (!node) return undefined
    const previous = document.activeElement

    const focusables = () =>
      Array.from(node.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(
        (el) => !el.disabled && el.offsetParent !== null
      )

    const initial = node.querySelector('[data-dialog-initial]') || focusables()[0]
    if (initial && initial.focus) initial.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        if (onClose) onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !node.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !node.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      if (previous && previous.focus) previous.focus()
    }
  }, [containerRef, onClose])
}
