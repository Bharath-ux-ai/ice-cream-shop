import { useEffect, useRef, useState } from 'react'
import useScrollFrames, { isSlowConnection } from '../hooks/useScrollFrames.js'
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
    copy: 'Scroll through a smooth 360-degree studio orbit of fresh berries, mint leaves, and cream drops.',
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

export default function ArtOfMeltingSection({ deferLoad = false, onFirstFrame, onProgress, onNavigate }) {
  const sectionRef = useRef(null)
  const bgLayerRef = useRef(null)
  const chapterRefs = useRef([])
  const ingredientRefs = useRef([])
  const progressBarRef = useRef(null)
  const [approaching, setApproaching] = useState(!deferLoad)
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion())
  const [slowNetwork] = useState(() => isSlowConnection())
  const staticMode = reducedMotion || slowNetwork

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Defer sequence downloads only when embedded below the fold
  useEffect(() => {
    if (!deferLoad) {
      setApproaching(true)
      return undefined
    }
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setApproaching(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setApproaching(true)
          observer.disconnect()
        }
      },
      { rootMargin: '750px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [deferLoad])

  const {
    canvasRef,
    isFirstFrameReady,
    renderProgress,
  } = useScrollFrames({
    basePath: '/frames/hero',
    mobileBasePath: '/frames/hero-mobile',
    frameCount: 96,
    mobileFrameCount: 48,
    initialFrames: 12,
    posterSrc: '/images/hero/hero-poster.webp',
    fit: 'fullscreen',
    topSafeArea: 76,
    subjectOffsetX: 0.07,
    enabled: !staticMode,
    deferSequence: !approaching,
    onFirstFrame,
    onProgress,
  })

  useEffect(() => {
    const section = sectionRef.current
    if (!section || staticMode) return undefined

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
      },
      (context) => {
        const { isDesktop } = context.conditions
        const scrollDist = isDesktop ? '+=220%' : '+=125%'

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: scrollDist,
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            onUpdate: (self) => {
              renderProgress(self.progress)
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress})`
              }
            },
          },
        })

        if (bgLayerRef.current) {
          tl.fromTo(bgLayerRef.current, { opacity: 0 }, { opacity: 0.9, duration: 0.7 }, 0.22)
        }

        const chapters = chapterRefs.current.filter(Boolean)
        if (chapters.length === 3) {
          gsap.set(chapters[0], { opacity: 1, y: 0 })
          gsap.set(chapters[1], { opacity: 0, y: 22 })
          gsap.set(chapters[2], { opacity: 0, y: 22 })

          tl.to(chapters[0], { opacity: 0, y: -16, duration: 0.14 }, 0.25)
            .to(chapters[1], { opacity: 1, y: 0, duration: 0.15 }, 0.31)
            .to(chapters[1], { opacity: 0, y: -16, duration: 0.14 }, 0.63)
            .to(chapters[2], { opacity: 1, y: 0, duration: 0.15 }, 0.69)
        }

        const pills = ingredientRefs.current.filter(Boolean)
        if (pills.length) {
          pills.forEach((pill, i) => {
            tl.fromTo(
              pill,
              { opacity: 0, x: isDesktop ? 20 : 0, y: 12, scale: 0.95 },
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.12 },
              0.38 + i * 0.08
            )
          })
        }
      },
      sectionRef
    )

    return () => {
      mm.revert()
    }
  }, [renderProgress, staticMode])

  return (
    <div className="relative">
      <section
        id="art-of-melting"
        ref={sectionRef}
        className="studio-melting-backdrop relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[72px]"
      >
      {/* Full-screen edge-to-edge canvas stage */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src="/images/hero/hero-poster.webp"
          alt="Rotating strawberry and vanilla ice cream cone surrounded by fresh strawberries"
          fetchPriority="high"
          decoding="async"
          className={`pointer-events-none absolute inset-x-0 bottom-0 top-[76px] h-[calc(100%-76px)] w-full object-cover transition-opacity duration-200 ${
            isFirstFrameReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <canvas
          ref={canvasRef}
          aria-label="Rotating strawberry and vanilla ice cream cone surrounded by fresh strawberries"
          className={`relative z-[1] h-full w-full transition-opacity duration-200 ${
            isFirstFrameReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Subtle warm cream shift overlay during scroll + text legibility protection */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-0"
        style={{
          background:
            'radial-gradient(circle at 55% 45%, rgba(255,246,234,0.14) 0%, rgba(255,250,245,0.34) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-full bg-gradient-to-b from-[#DFB2B0]/70 via-transparent to-[#ECC8C5]/75 lg:w-[44%] lg:bg-gradient-to-r lg:from-[#DDAEAD]/70 lg:via-[#DDAEAD]/25 lg:to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 z-[2] h-14 bg-gradient-to-b from-[#ECC5BF]/55 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-8 pt-4 sm:px-8 lg:grid lg:grid-cols-[minmax(0,380px)_1fr_auto] lg:items-center lg:gap-8 lg:px-12 lg:py-0">
        <div className="relative z-10 lg:max-w-[330px] xl:max-w-[390px]">
          {staticMode ? (
            <div>
              <span className="eyebrow-pill mb-3">02 / The Bloom</span>
              <h2 className="text-3xl font-black uppercase leading-[0.95] tracking-tight text-cocoa sm:text-5xl xl:text-[3.4rem]">
                THE ART OF MELTING.
              </h2>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-cocoa/80 sm:text-lg">
                Silky ribbons of blush cream, wild berries, and fresh mint captured mid-swirl.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 grid-rows-1">
              {CHAPTERS.map((chapter, idx) => (
                <div
                  key={chapter.eyebrow}
                  ref={(el) => {
                    chapterRefs.current[idx] = el
                  }}
                  className={`col-start-1 row-start-1 ${idx === 0 ? '' : 'opacity-0'}`}
                >
                  <span className="eyebrow-pill mb-3">{chapter.eyebrow}</span>
                  <h2 className="text-3xl font-black uppercase leading-[0.95] tracking-tight text-cocoa sm:text-5xl lg:text-[2.85rem] xl:text-[3.4rem]">
                    {chapter.title}
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-cocoa/80 sm:mt-4 sm:text-lg">
                    {chapter.copy}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:block" aria-hidden="true" />

        <div className="relative z-10 order-3 flex flex-wrap gap-2 lg:w-[195px] lg:flex-col lg:items-end lg:gap-3 xl:w-[220px]">
          {ORBITING_NOTES.map((item, idx) => (
            <div
              key={item.label}
              ref={(el) => {
                ingredientRefs.current[idx] = el
              }}
              className={`rounded-full border border-cocoa/10 px-4 py-2 text-xs font-semibold tracking-wide text-cocoa shadow-[0_8px_20px_-14px_rgba(73,52,47,0.3)] ${item.tint} ${
                staticMode ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {item.label}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-3 pb-6">
        <div className="h-[2px] w-56 overflow-hidden rounded-full bg-cocoa/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-cocoa"
            style={{ transform: `scaleX(${staticMode ? 1 : 0})` }}
          />
        </div>
        <div className="flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/70">
          <span>{staticMode ? 'Chapter II' : 'Scroll to spin'}</span>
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
