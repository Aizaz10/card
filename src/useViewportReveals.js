import { useLayoutEffect, useRef } from 'react'

export function useViewportReveals(rootRef, ready) {
  const startRef = useRef(null)

  useLayoutEffect(() => {
    if (!window.IntersectionObserver) return

    const root = rootRef.current
    const targets = root.querySelectorAll('[data-reveal]')
    let observer

    function reset() {
      observer?.disconnect()
      targets.forEach((target) => delete target.dataset.revealState)
    }

    try {
      observer = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting || target.dataset.revealState !== 'pending') continue
          target.dataset.revealState = 'visible'
          observer.unobserve(target)
        }
      }, { rootMargin: '0px 0px -12px' })
    } catch {
      return
    }

    // Prepare the entrances before the doors expose the page.
    targets.forEach((target) => { target.dataset.revealState = 'pending' })

    startRef.current = () => {
      try {
        targets.forEach((target) => observer.observe(target))
      } catch {
        reset()
      }
    }

    function revealFocusedContent(event) {
      const target = event.target.closest('[data-reveal-state]')
      if (!target) return
      delete target.dataset.revealState
      observer.unobserve(target)
    }

    root.addEventListener('focusin', revealFocusedContent)
    return () => {
      reset()
      root.removeEventListener('focusin', revealFocusedContent)
      startRef.current = null
    }
  }, [rootRef])

  useLayoutEffect(() => {
    if (ready) startRef.current?.()
  }, [ready])
}
