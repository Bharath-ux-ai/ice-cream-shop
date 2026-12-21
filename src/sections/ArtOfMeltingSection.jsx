import { useEffect, useRef, useState } from 'react'
import { isSlowConnection } from '../hooks/useScrollFrames.js'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'

const CHAPTERS = [
  {
    eyebrow: '01 / Suspended',
    title: 'CRAFTED IN STILLNESS.',
    copy: 'Layered strawberry and vanilla bean scoops poised above a golden wafer cone.',
  },
  {
    eyebrow: '02 / The Orbit',
    title: 'THE ART OF MELTING.',
    copy: 'Continuous 360-degree studio swirl of fresh berries, mint leaves, and velvet cream.',
  },
  {
    eyebrow: '03 / 360° Craft',
    title: 'PURE JOY IN EVERY ANGLE.',
    copy: 'Every side reveals whole fruit, real vanilla bean, and light artisanal churn.',
  },
]

const ORBITING_NOTES = [
  { label: 'Strawberry Scoops', tint: 'bg-strawberry/95' },
  { label: 'Vanilla Bean Cloud', tint: 'bg-vanilla/95' },
  { label: 'Fresh Berry Slices', tint: 'bg-milk/95' },
  { label: 'Crisp Golden Wafer', tint: 'bg-pistachio/95' },
]

export default function ArtOfMeltingSection({ onFirstFrame, onProgress, onNavigate }) {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const ingredientRefs = useRef([])
  const onFirstFrameRef = useRef(onFirstFrame)
  const onProgressRef = useRef(onProgress)
  onFirstFrameRef.current = onFirstFrame
  onProgressRef.current = onProgress

  const [activeChapter, setActiveChapter] = useState(1) // Starts on "THE ART OF MELTING."
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion())
  const [slowNetwork] = useState(() => isSlowConnection())
  const [videoReady, setVideoReady] = useState(false)
  const [videoSrc, setVideoSrc] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? '/videos/swirl-loop-mobile.mp4'
      : '/videos/swirl-loop.mp4'
  )
  const staticMode = reducedMotion || slowNetwork

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqMobile = window.matchMedia('(max-width: 767px)')

    const syncPreferences = () => {
      setReducedMotion(mqMotion.matches)
      setVideoSrc(mqMobile.matches ? '/videos/swirl-loop-mobile.mp4' : '/videos/swirl-loop.mp4')
    }
    syncPreferences()

    mqMotion.addEventListener('change', syncPreferences)
    mqMobile.addEventListener('change', syncPreferences)
    return () => {
      mqMotion.removeEventListener('change', syncPreferences)
      mqMobile.removeEventListener('change', syncPreferences)
    }
  }, [])

  // Handle seamless muted looping playback & rapid preloader exit
  useEffect(() => {
    if (staticMode) {
      onProgressRef.current?.(1)
      onFirstFrameRef.current?.()
      return undefined
    }

    const video = videoRef.current
    if (!video) return undefined
    let active = true

    video.muted = true
    video.defaultMuted = true
    video.volume = 0

    const markReady = () => {
      if (!active) return
      setVideoReady(true)
      onProgressRef.current?.(1)
      onFirstFrameRef.current?.()
    }

    const attemptPlay = () => {
      if (!active) return
      video.muted = true
      video.volume = 0
      const playPromise = video.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          markReady()
        })
      }
    }

    if (video.readyState >= 2) {
      markReady()
    }
    attemptPlay()

    const safetyTimer = window.setTimeout(() => {
      if (!active) return
      onProgressRef.current?.(1)
      onFirstFrameRef.current?.()
    }, 800)

    return () => {
      active = false
      window.clearTimeout(safetyTimer)
    }
  }, [staticMode, videoSrc])

  // Gentle GPU-cheap entrance for ingredient pills (without trapping scroll)
  useEffect(() => {
    const section = sectionRef.current
    if (!section || staticMode) return undefined

    const ctx = gsap.context(() => {
      const pills = ingredientRefs.current.filter(Boolean)
      if (pills.length) {
        gsap.fromTo(
          pills,
          { opacity: 0, x: 14, scale: 0.96 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power2.out',
            delay: 0.2,
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [staticMode])

  const currentChapter = CHAPTERS[activeChapter] || CHAPTERS[1]

  return (
    <div className="relative">
      <section
        id="art-of-melting"
        ref={sectionRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[72px]"
        style={{
          background:
            'linear-gradient(108deg, #E1ABA1 0%, #ECC9BE 45%, #EFD0C5 76%, #E4B2A7 100%)',
        }}
      >
        {/* Seamless full-bleed looping video stage (zero edge seams on any viewport) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src="/images/hero/hero-poster.webp"
            alt="Rotating strawberry and vanilla ice cream cone surrounded by fresh strawberries"
            fetchPriority="high"
            decoding="async"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
              videoReady && !staticMode ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {!staticMode && (
            <video
              ref={videoRef}
              src={videoSrc}
              poster="/images/hero/hero-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              controls={false}
              disablePictureInPicture
              preload="auto"
              onLoadedMetadata={() => onProgressRef.current?.(0.65)}
              onLoadedData={() => {
                setVideoReady(true)
                onProgressRef.current?.(1)
                onFirstFrameRef.current?.()
              }}
              onCanPlay={() => {
                setVideoReady(true)
                onProgressRef.current?.(1)
                onFirstFrameRef.current?.()
              }}
              onError={() => onFirstFrameRef.current?.()}
              aria-label="Continuous swirling strawberry and vanilla ice cream cone surrounded by berries"
              className={`relative z-[1] h-full w-full transform-gpu object-cover object-center will-change-transform transition-opacity duration-300 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Soft gradient vignette protecting left typography readability without box lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse 52% 64% at 14% 52%, rgba(226,174,174,0.38) 0%, rgba(226,174,174,0) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-6 pt-4 sm:px-8 lg:grid lg:grid-cols-[minmax(0,380px)_1fr_auto] lg:items-center lg:gap-8 lg:px-12 lg:py-0">
          <div className="relative z-10 lg:max-w-[330px] xl:max-w-[390px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-milk/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/80 mb-3">
              {currentChapter.eyebrow}
            </span>
            <h1 className="text-3xl font-black uppercase leading-[0.95] tracking-tight text-cocoa sm:text-5xl lg:text-[2.95rem] xl:text-[3.5rem]">
              {currentChapter.title}
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cocoa/85 sm:mt-4 sm:text-lg">
              {currentChapter.copy}
            </p>

            {/* Interactive chapter switcher pills */}
            <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Story chapters">
              {CHAPTERS.map((ch, idx) => {
                const active = activeChapter === idx
                return (
                  <button
                    key={ch.eyebrow}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveChapter(idx)}
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? 'bg-cocoa text-milk'
                        : 'border border-cocoa/15 bg-milk/75 text-cocoa/75 hover:bg-milk'
                    }`}
                  >
                    {ch.eyebrow.split('/')[0].trim()}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="hidden lg:block" aria-hidden="true" />

          <div className="relative z-10 order-3 flex flex-wrap gap-2 lg:w-[195px] lg:flex-col lg:items-end lg:gap-3 xl:w-[220px]">
            {ORBITING_NOTES.map((item, idx) => (
              <div
                key={item.label}
                ref={(el) => {
                  ingredientRefs.current[idx] = el
                }}
                className={`rounded-full border border-cocoa/10 px-4 py-2 text-xs font-semibold tracking-wide text-cocoa shadow-[0_8px_20px_-14px_rgba(73,52,47,0.3)] ${item.tint}`}
              >
                {item.label}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom navigation bar */}
        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-3 pb-6">
          <div className="flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/75">
            <span>The Swirl Loop</span>
            {onNavigate && (
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('/')
                }}
                className="underline decoration-cocoa/35 underline-offset-4 transition-colors hover:text-cocoa"
              >
                Back to Home
              </a>
            )}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-b from-transparent to-milk"
        />
      </section>
    </div>
  )
}
