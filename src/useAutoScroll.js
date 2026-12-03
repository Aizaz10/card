import { useEffect, useRef } from 'react'

const INTERACTION_EVENTS = ['touchstart', 'touchmove', 'wheel', 'mousedown', 'keydown']
const IDLE_DELAY = 4000
const START_DELAY = 800
const SCROLL_INTERVAL = 35

export function useAutoScroll(ready) {
  const idleTimer = useRef()
  const scrollTimer = useRef()

  useEffect(() => {
    if (!ready) return

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')

    function stopScrolling() {
      window.clearTimeout(idleTimer.current)
      window.clearInterval(scrollTimer.current)
    }

    function scheduleScroll(delay) {
      stopScrolling()
      if (motionPreference.matches) return

      idleTimer.current = window.setTimeout(() => {
        scrollTimer.current = window.setInterval(() => {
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
    motionPreference.addEventListener('change', pauseForInteraction)
    INTERACTION_EVENTS.forEach((type) => {
      window.addEventListener(type, pauseForInteraction, { passive: true })
    })

    return () => {
      stopScrolling()
      motionPreference.removeEventListener('change', pauseForInteraction)
      INTERACTION_EVENTS.forEach((type) => {
        window.removeEventListener(type, pauseForInteraction)
      })
    }
  }, [ready])
}
