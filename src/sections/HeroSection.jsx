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
  const [videoSrc, setVideoSrc] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768
      ? '/videos/hero-loop-mobile.mp4'
      : '/videos/hero-loop.mp4'
  )
  const staticMode = reducedMotion || slowNetwork

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqMobile = window.matchMedia('(max-width: 767px)')

    const syncPreferences = () => {
      setReducedMotion(mqMotion.matches)
      setVideoSrc(mqMobile.matches ? '/videos/hero-loop-mobile.mp4' : '/videos/hero-loop.mp4')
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

  const posterSrc = staticMode
    ? '/images/hero/experience-poster.webp'
    : '/images/hero/story-poster.webp'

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
        {/* Seamless full-bleed looping video stage (zero edge seams on any viewport) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={posterSrc}
            alt="Strawberry swirl soft-serve ice cream cone with berries and cream ribbon"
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
              className={`relative z-[1] h-full w-full transform-gpu object-cover object-center will-change-transform transition-opacity duration-300 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Soft gradient vignette protecting left typography readability without vertical lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse 52% 64% at 14% 52%, rgba(226,174,174,0.38) 0%, rgba(226,174,174,0) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-5 pt-3 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:px-12 lg:py-0">
          {/* Left editorial typography */}
          <div className="relative z-10 flex flex-1 flex-col justify-between lg:block lg:max-w-[330px] xl:max-w-[390px] 2xl:max-w-[430px]">
            <div className="max-w-md pt-1 lg:pt-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-milk/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/80 mb-3 lg:mb-4">
                Small-Batch Creamery
              </span>

              <h1 className="text-[2.35rem] font-black uppercase leading-[0.92] tracking-tight text-cocoa sm:text-6xl lg:text-[3.35rem] xl:text-[4.15rem] 2xl:text-[4.55rem]">
                A LITTLE SCOOP
                <br />
                OF HAPPINESS.
              </h1>
            </div>

            <div className="mt-auto pb-2 pt-4 lg:mt-6 lg:pb-0 lg:pt-0">
              <p className="max-w-sm text-sm leading-relaxed text-cocoa/85 sm:text-base lg:text-lg">
                Crafted with love. Served with a little magic.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-4">
                <Button
                  href="#flavours"
                  className="!px-5 !py-2.5 !text-sm sm:!px-7 sm:!py-3.5 sm:!text-base"
                >
                  Explore Flavours
                </Button>
                <Button
                  href="#story"
                  variant="outline"
                  className="!border-cocoa/60 !bg-milk/85 !px-5 !py-2.5 !text-sm sm:!px-7 sm:!py-3.5 sm:!text-base"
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
        <div className="relative z-10 flex items-center justify-center pb-5 pt-1 sm:pb-7">
          <a
            href="#story"
            className="group inline-flex flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-cocoa/75 transition-colors hover:text-cocoa"
          >
            <span>Explore below</span>
            <span
              aria-hidden="true"
              className="flex h-7 w-4 justify-center rounded-full border border-cocoa/40 bg-milk/70 p-1"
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
