import { useEffect, useRef, useState } from 'react'
import Button from '../components/Button.jsx'
import { isSlowConnection } from '../hooks/useScrollFrames.js'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'

const HERO_TACTILE_NOTES = [
  { label: '01 / Cream', title: 'Whipped Strawberry Swirl' },
  { label: '02 / Berries', title: 'Wild Raspberry & Berry' },
  { label: '03 / Botanical', title: 'Madagascar Vanilla & Mint' },
]

export default function HeroSection({ onFirstFrame, onProgress }) {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const notesRef = useRef([])
  const onFirstFrameRef = useRef(onFirstFrame)
  const onProgressRef = useRef(onProgress)
  onFirstFrameRef.current = onFirstFrame
  onProgressRef.current = onProgress

  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion())
  const [slowNetwork] = useState(() => isSlowConnection())
  const [videoReady, setVideoReady] = useState(false)
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  )
  const staticMode = reducedMotion || slowNetwork

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqMobile = window.matchMedia('(max-width: 767px)')

    const syncPreferences = () => {
      setReducedMotion(mqMotion.matches)
      setIsMobileViewport(mqMobile.matches)
    }
    syncPreferences()

    mqMotion.addEventListener('change', syncPreferences)
    mqMobile.addEventListener('change', syncPreferences)
    return () => {
      mqMotion.removeEventListener('change', syncPreferences)
      mqMobile.removeEventListener('change', syncPreferences)
    }
  }, [])

  const videoSrc = isMobileViewport ? '/videos/hero-loop-mobile.mp4' : '/videos/hero-loop.mp4'
  const posterSrc = staticMode
    ? isMobileViewport
      ? '/images/hero/story-poster-mobile.webp'
      : '/images/hero/experience-poster.webp'
    : isMobileViewport
      ? '/images/hero/story-poster-mobile.webp'
      : '/images/hero/story-poster.webp'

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

  // Subtle GPU-cheap entrance stagger for tasting notes
  useEffect(() => {
    const section = sectionRef.current
    if (!section || staticMode) return undefined

    const ctx = gsap.context(() => {
      const notes = notesRef.current.filter(Boolean)
      if (notes.length) {
        gsap.fromTo(
          notes,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power2.out',
            delay: 0.2,
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [staticMode])

  return (
    <div className="relative">
      <section
        id="home"
        ref={sectionRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[72px]"
        style={{
          background:
            'linear-gradient(108deg, #D9A5A7 0%, #E7BEBA 38%, #F2D8CE 74%, #ECD1BF 100%)',
        }}
      >
        {/* Seamless full-bleed looping video stage (exact frame-0 mobile/desktop sync) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={posterSrc}
            alt="Strawberry swirl soft-serve ice cream cone with berries and cream ribbon"
            fetchPriority="high"
            decoding="async"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center saturate-[1.12] contrast-[1.03] brightness-[1.02] transition-opacity duration-300 ${
              videoReady && !staticMode ? 'opacity-0' : 'opacity-100'
            }`}
          />
          {!staticMode && (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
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
              aria-label="Spinning strawberry swirl soft-serve ice cream cone in a smooth studio loop"
              className={`relative z-[1] h-full w-full transform-gpu object-cover object-center saturate-[1.12] contrast-[1.03] brightness-[1.02] will-change-transform transition-opacity duration-300 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Mobile: lifted bottom veil smoothly behind text block; Desktop: soft left readability fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(222,172,172,0)_0%,rgba(222,172,172,0)_46%,rgba(248,214,220,0.80)_70%,rgba(248,214,220,0.95)_100%)] lg:bg-[radial-gradient(ellipse_52%_64%_at_14%_52%,rgba(226,174,174,0.38)_0%,rgba(226,174,174,0)_100%)]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-4 pb-6 pt-4 sm:px-8 sm:pb-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:justify-between lg:px-12 lg:py-0">
          {/* Mobile: lifted bottom text stack nicely seated below the raised cone; Desktop: left column */}
          <div className="relative z-10 mt-auto pb-1 text-center lg:mt-0 lg:block lg:max-w-[330px] lg:pb-0 lg:text-left xl:max-w-[390px] 2xl:max-w-[430px]">
            <div className="mx-auto max-w-full lg:mx-0 lg:max-w-md">
              <span className="mb-1.5 inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-milk/90 px-3 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-cocoa/85 sm:mb-2.5 sm:px-3.5 sm:py-1 sm:text-[10px] lg:mb-4 lg:py-1.5 lg:text-[11px]">
                Small-Batch Creamery
              </span>

              <h1 className="text-[clamp(1.48rem,6.3vw,2.45rem)] font-black uppercase leading-[0.94] tracking-tight text-cocoa sm:text-5xl lg:text-[3.35rem] xl:text-[4.15rem] 2xl:text-[4.55rem]">
                A LITTLE SCOOP
                <br />
                OF HAPPINESS.
              </h1>
            </div>

            <div className="pb-0.5 pt-2 lg:mt-6 lg:pb-0 lg:pt-0">
              <p className="mx-auto max-w-[300px] text-xs font-medium leading-snug text-cocoa/90 sm:max-w-sm sm:text-base lg:mx-0 lg:text-lg lg:leading-relaxed">
                Crafted with love. Served with a little magic.
              </p>
              <div className="mt-2.5 flex flex-nowrap items-center justify-center gap-2 sm:mt-4 sm:gap-4 lg:mt-6 lg:justify-start">
                <Button
                  href="#flavours"
                  variant="soft"
                  className="whitespace-nowrap !px-4 !py-2 !text-xs sm:!px-7 sm:!py-3.5 sm:!text-base"
                >
                  Explore Flavours
                </Button>
                <Button
                  href="#story"
                  variant="outline"
                  className="whitespace-nowrap !border-cocoa/55 !bg-milk/90 !px-4 !py-2 !text-xs shadow-sm sm:!px-7 sm:!py-3.5 sm:!text-base"
                >
                  Our Story
                </Button>
              </div>
            </div>
          </div>

          {/* Right margin: solid-surface tasting notes kept clear of right viewport edge */}
          <aside
            aria-label="Signature notes"
            className="relative z-10 hidden w-[180px] flex-col gap-4 justify-self-end pr-1 lg:flex xl:w-[210px]"
          >
            {HERO_TACTILE_NOTES.map((item, idx) => (
              <div
                key={item.label}
                ref={(el) => {
                  notesRef.current[idx] = el
                }}
                className="rounded-2xl border border-cocoa/10 bg-milk/95 px-4 py-3.5 shadow-[0_10px_24px_-18px_rgba(73,52,47,0.3)]"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cocoa/55">
                  {item.label}
                </p>
                <p className="mt-1 font-display text-base font-bold text-cocoa">{item.title}</p>
              </div>
            ))}
          </aside>
        </div>

        {/* Scroll indicator */}
        <div className="relative z-10 flex items-center justify-center pb-5 pt-0.5 sm:pb-7">
          <a
            href="#story"
            className="group inline-flex flex-col items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-cocoa/80 transition-colors hover:text-cocoa sm:gap-2 sm:text-[11px]"
          >
            <span>Explore below</span>
            <span
              aria-hidden="true"
              className="hidden h-7 w-4 justify-center rounded-full border border-cocoa/40 bg-milk/75 p-1 sm:flex"
            >
              <span className="h-1.5 w-1 rounded-full bg-cocoa animate-scroll-dot" />
            </span>
          </a>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1] h-10 bg-gradient-to-b from-transparent to-milk/50"
        />
      </section>
    </div>
  )
}
