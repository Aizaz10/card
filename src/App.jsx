import { useEffect, useRef, useState } from 'react'
import { useAutoScroll } from './useAutoScroll.js'
import { useViewportReveals } from './useViewportReveals.js'

const CEREMONY_TITLE = 'Takmeel-ul-Quran'
const EVENT_DATE = 'Saturday, 19th December 2026'
const EVENT_START = Date.parse('2026-12-19T22:00:00+05:00')
const DOOR_TRANSITION_MS = 1500
const DOOR_TIMING = { '--door-duration': `${DOOR_TRANSITION_MS}ms` }
const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Ibne+Insha+Park+Allama+Iqbal+Town+North+Nazimabad+Karachi'
const SCHEDULE = [
  { time: '10:00 PM', dateTime: '22:00', activity: 'Gathering' },
  { time: '10:30 PM', dateTime: '22:30', activity: 'Bayan' },
  { time: '11:00 PM', dateTime: '23:00', activity: 'Dinner' },
]

function Ornament({ className = '', reveal = false }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true" data-reveal={reveal ? 'up' : undefined}>
      <path d="M24 2 30 9.5 39.5 8.5 38.5 18 46 24 38.5 30 39.5 39.5 30 38.5 24 46 18 38.5 8.5 39.5 9.5 30 2 24 9.5 18 8.5 8.5 18 9.5 24 2Z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M24 8 28.7 14.5 35.3 12.7 33.5 19.3 40 24 33.5 28.7 35.3 35.3 28.7 33.5 24 40 19.3 33.5 12.7 35.3 14.5 28.7 8 24 14.5 19.3 12.7 12.7 19.3 14.5 24 8Z" stroke="currentColor" strokeWidth=".85" />
      <path d="m24 16 2.2 5.8L32 24l-5.8 2.2L24 32l-2.2-5.8L16 24l5.8-2.2L24 16Z" fill="currentColor" />
    </svg>
  )
}

function Divider({ className = '' }) {
  return (
    <div className={`ornament-divider ${className}`} data-reveal="divider" aria-hidden="true">
      <Ornament className="size-4 shrink-0" />
    </div>
  )
}

function OpeningDoors({ opening, onOpen, onOpened }) {
  function handleDoorTransition(event) {
    if (opening && event.target === event.currentTarget && event.propertyName === 'transform') {
      onOpened()
    }
  }

  return (
    <div
      className={`opening-screen ${opening ? 'is-opening' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      style={DOOR_TIMING}
    >
      <div className="door door-left" aria-hidden="true">
        <div className="door-panel" />
        <div className="door-arch" />
        <Ornament className="door-rosette door-rosette-top" />
        <Ornament className="door-rosette door-rosette-bottom" />
      </div>
      <div className="door door-right" aria-hidden="true" onTransitionEnd={handleDoorTransition}>
        <div className="door-panel" />
        <div className="door-arch" />
        <Ornament className="door-rosette door-rosette-top" />
        <Ornament className="door-rosette door-rosette-bottom" />
      </div>
      <div className="welcome-content relative mx-auto flex flex-col items-center px-5 text-center">
        <Ornament className="welcome-ornament" />
        <h2 id="welcome-title" className="welcome-title">{CEREMONY_TITLE}</h2>
        <p className="welcome-name">Aiza Zahid</p>
        <button className="open-button" type="button" onClick={onOpen} disabled={opening}>
          Open Invitation
        </button>
      </div>
    </div>
  )
}

function AutoScrollButton({ paused, onToggle }) {
  const label = paused ? 'Resume auto-scroll' : 'Pause auto-scroll'

  return (
    <button className="auto-scroll-button" type="button" onClick={onToggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d={paused ? 'm9 5 10 7-10 7Z' : 'M9 5v14m6-14v14'} />
      </svg>
    </button>
  )
}

function secondsRemaining() {
  return Math.max(0, Math.ceil((EVENT_START - Date.now()) / 1000))
}

function Countdown() {
  const [seconds, setSeconds] = useState(secondsRemaining)

  useEffect(() => {
    if (secondsRemaining() === 0) {
      setSeconds(0)
      return
    }

    const interval = window.setInterval(() => {
      const remaining = secondsRemaining()
      setSeconds(remaining)
      if (remaining === 0) window.clearInterval(interval)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  const units = [
    ['Days', Math.floor(seconds / 86400)],
    ['Hours', Math.floor((seconds % 86400) / 3600)],
    ['Minutes', Math.floor((seconds % 3600) / 60)],
    ['Seconds', seconds % 60],
  ]

  return (
    <ul className="countdown mx-auto mt-6 grid max-w-md grid-cols-4 gap-2.5 sm:mt-7 sm:gap-4" aria-label={`Countdown to the ${CEREMONY_TITLE}`}>
      {units.map(([label, value], index) => (
        <li
          className="countdown-card relative flex min-w-0 flex-col items-center justify-center"
          data-reveal="up"
          style={{ '--reveal-step': index }}
          key={label}
        >
          <svg className="arch-frame" viewBox="0 0 112 104" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M1 94V30C1 16 35 18 56 1C77 18 111 16 111 30V94Q111 103 102 103H10Q1 103 1 94Z" />
          </svg>
          <span className="countdown-number">{String(value).padStart(2, '0')}</span>
          <span className="countdown-label">{label}</span>
        </li>
      ))}
    </ul>
  )
}

export function App() {
  const [phase, setPhase] = useState('closed')
  const [scrollPaused, setScrollPaused] = useState(false)
  const [guestName] = useState(() => new URLSearchParams(window.location.search).get('to')?.trim())
  const heroRef = useRef(null)
  const mainRef = useRef(null)
  const invitationReady = phase === 'open'

  const autoScrollAvailable = useAutoScroll(invitationReady && !scrollPaused)
  useViewportReveals(mainRef, invitationReady)

  useEffect(() => {
    if (invitationReady) {
      heroRef.current.focus({ preventScroll: true })
      return
    }

    const page = document.documentElement
    const previousOverflow = page.style.overflow
    page.style.overflow = 'hidden'

    return () => {
      page.style.overflow = previousOverflow
    }
  }, [invitationReady])

  useEffect(() => {
    if (phase !== 'opening') return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timeout = window.setTimeout(() => setPhase('open'), reduceMotion ? 0 : DOOR_TRANSITION_MS + 100)
    return () => window.clearTimeout(timeout)
  }, [phase])

  return (
    <>
      {!invitationReady && (
        <OpeningDoors
          opening={phase === 'opening'}
          onOpen={() => setPhase('opening')}
          onOpened={() => setPhase('open')}
        />
      )}

      <main
        ref={mainRef}
        inert={!invitationReady}
        data-verse-entrance={phase !== 'closed' ? '' : undefined}
        style={DOOR_TIMING}
      >
        <section
          aria-label="Opening Quranic verse"
          className="verse-section px-5 pb-8 pt-10 text-center sm:px-8 sm:pb-10 sm:pt-12"
          ref={heroRef}
          tabIndex={-1}
        >
          <div className="verse-frame mx-auto max-w-3xl px-3 pb-7 pt-4 sm:px-10 sm:pb-8 sm:pt-5">
            <Ornament className="hero-ornament mx-auto" />
            <p className="arabic-verse mt-3" lang="ar" dir="rtl">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</p>
            <blockquote className="verse-translation mt-1">
              “And recite the Quran with measured recitation.”
            </blockquote>
            <p className="eyebrow verse-reference mt-3">Surah Al-Muzzammil 73:4</p>
          </div>
          <a className="scroll-indicator mx-auto mt-3" href="#invitation" aria-label="Scroll to the invitation" />
          {invitationReady && autoScrollAvailable && (
            <AutoScrollButton paused={scrollPaused} onToggle={() => setScrollPaused((paused) => !paused)} />
          )}
        </section>

        <section className="blush-section px-5 py-12 text-center sm:px-8 sm:py-14" id="invitation" aria-label="Invitation">
          <Divider className="mx-auto" />
          {guestName && <p className="guest-name mt-4" data-reveal="up">Respected {guestName},</p>}
          <p
            className={`hosts ${guestName ? 'mt-3' : 'mt-5'}`}
            data-reveal="up"
            style={{ '--reveal-step': guestName ? 1 : 0 }}
          >Mr. &amp; Mrs. Zahid Tariq</p>
          <p
            className="invitation-copy mx-auto mt-3 max-w-lg"
            data-reveal="up"
            style={{ '--reveal-step': guestName ? 2 : 1 }}
          >
            Cordially invite you to the {CEREMONY_TITLE} of our beloved daughter
          </p>
          <h1
            className="honoree mt-5 sm:mt-6"
            data-reveal="honoree"
            style={{ '--reveal-step': guestName ? 3 : 2 }}
          >
            Aiza Zahid
          </h1>
        </section>

        <section className="px-4 py-12 text-center sm:px-8 sm:py-14" aria-labelledby="event-date">
          <h2 className="section-heading" id="event-date" data-reveal="up">
            <time dateTime="2026-12-19">{EVENT_DATE}</time>
          </h2>
          <Countdown />
        </section>

        <section className="blush-section px-5 py-12 sm:px-8 sm:py-14" aria-label="Schedule and venue">
          <div className="mx-auto grid max-w-3xl gap-4 md:grid-cols-2 md:gap-5">
            <article className="detail-card flex flex-col items-center px-5 py-7 text-center sm:px-8">
              <span className="detail-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <h2 className="eyebrow detail-label mt-3">Schedule</h2>
              <ul className="schedule mt-4 w-full max-w-64">
                {SCHEDULE.map(({ time, dateTime, activity }, index) => (
                  <li className="schedule-row" data-reveal="up" style={{ '--reveal-step': index }} key={dateTime}>
                    <time dateTime={dateTime}>{time}</time>
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="detail-card flex flex-col items-center px-5 py-7 text-center sm:px-8" data-reveal="up">
              <span className="detail-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M19 10c0 4.7-7 10-7 10s-7-5.3-7-10a7 7 0 1 1 14 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </span>
              <h2 className="eyebrow detail-label mt-3">Venue</h2>
              <p className="venue-name mt-3">Ibne Insha Park</p>
              <p className="venue-address mx-auto mt-1 max-w-60">Allama Iqbal Town, North Nazimabad, Karachi</p>
              <a className="maps-link mt-4" href={MAPS_URL} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </article>
          </div>
        </section>

        <section className="px-5 py-12 text-center sm:px-8 sm:py-14" aria-labelledby="dress-code">
          <div className="dress-card relative mx-auto max-w-md px-5 pb-6 pt-8">
            <svg className="arch-frame" viewBox="0 0 440 134" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M1 122V41C1 21 158 24 220 1C282 24 439 21 439 41V122Q439 133 428 133H12Q1 133 1 122Z" />
            </svg>
            <Ornament className="dress-ornament mx-auto" reveal />
            <h2 className="eyebrow detail-label mt-2" id="dress-code" data-reveal="up" style={{ '--reveal-step': 1 }}>Dress Code</h2>
            <p className="dress-text mt-2" data-reveal="up" style={{ '--reveal-step': 2 }}>Off-white for men and dark for women</p>
          </div>
        </section>

        <section className="blush-section px-5 py-12 text-center sm:px-8 sm:py-14" aria-labelledby="dua">
          <Divider className="mx-auto" />
          <h2 className="eyebrow section-caption mt-4" id="dua" data-reveal="fade">Closing Dua</h2>
          <blockquote className="english-dua mx-auto mt-4 max-w-2xl" data-reveal="fade" style={{ '--reveal-step': 1 }}>
            “O Allah, make the Holy Quran the spring of her heart, the light of her chest, and grant Aiza steadfastness and barakah in preserving and practicing Your Word.”
          </blockquote>
          <p className="urdu-dua mx-auto mt-5 max-w-2xl" lang="ur" dir="rtl" data-reveal="fade" style={{ '--reveal-step': 2 }}>
            اے اللہ! قرآنِ پاک کو اس کے دل کی بہار بنا دے اور اسے اس پر عمل کرنے اور یاد رکھنے کی توفیق عطا فرما۔
          </p>
          <Divider className="mx-auto mt-6" />
        </section>

        <footer className="footer px-5 py-8 text-center" data-reveal="fade">
          <a className="underline underline-offset-4" href="https://wa.me/923702542641" target="_blank" rel="noopener noreferrer">Click here</a>
          {' '}to make yours
        </footer>
      </main>
    </>
  )
}
