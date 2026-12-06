import { useEffect, useState } from 'react'

const INTERACTION_EVENTS = ['touchstart', 'touchmove', 'wheel', 'mousedown', 'keydown']
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const IDLE_DELAY = 4000
const START_DELAY = 800
const SCROLL_INTERVAL = 35

export function useAutoScroll(enabled) {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(REDUCED_MOTION).matches)

  useEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION)
    function syncPreference() {
      setReducedMotion(preference.matches)
    }

    if (!preference.addEventListener) {
      preference.addListener(syncPreference)
      return () => preference.removeListener(syncPreference)
    }

    preference.addEventListener('change', syncPreference)
    return () => preference.removeEventListener('change', syncPreference)
  }, [])

  useEffect(() => {
    if (!enabled || reducedMotion) return

    let idleTimer
    let scrollTimer

    function stopScrolling() {
      window.clearTimeout(idleTimer)
      window.clearInterval(scrollTimer)
    }

    function scheduleScroll(delay) {
      stopScrolling()

      idleTimer = window.setTimeout(() => {
        scrollTimer = window.setInterval(() => {
          const page = document.scrollingElement
          const bottom = page.scrollHeight - page.clientHeight
          if (page.scrollTop >= bottom - 0.5) {
            stopScrolling()
            return
          }

          page.scrollTop += 1
        }, SCROLL_INTERVAL)
      }, delay)
    }

    function pauseForInteraction() {
      scheduleScroll(IDLE_DELAY)
    }

    scheduleScroll(START_DELAY)
    INTERACTION_EVENTS.forEach((type) => {
      window.addEventListener(type, pauseForInteraction, { passive: true })
    })

    return () => {
      stopScrolling()
      INTERACTION_EVENTS.forEach((type) => {
        window.removeEventListener(type, pauseForInteraction)
      })
    }
  }, [enabled, reducedMotion])

  return !reducedMotion
}
