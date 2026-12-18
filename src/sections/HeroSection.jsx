import { useEffect, useRef, useState } from 'react'
import Button from '../components/Button.jsx'
import useScrollFrames, { isSlowConnection } from '../hooks/useScrollFrames.js'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'

const HERO_TACTILE_NOTES = [
  { label: '01 / Cream', title: 'Whipped Strawberry Swirl' },
  { label: '02 / Berries', title: 'Wild Raspberry & Berry' },
  { label: '03 / Botanical', title: 'Madagascar Vanilla & Mint' },
]

export default function HeroSection({ onFirstFrame, onProgress }) {
  const sectionRef = useRef(null)
  const copyRef = useRef(null)
  const headlineRef = useRef(null)
  const scrollCueRef = useRef(null)
  const notesRef = useRef([])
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

  const {
    canvasRef,
    isFirstFrameReady,
    renderProgress,
  } = useScrollFrames({
    basePath: '/frames/story',
    mobileBasePath: '/frames/story-mobile',
    frameCount: 192,
    mobileFrameCount: 96,
    initialFrames: 12,
    posterSrc: staticMode
      ? '/images/hero/experience-poster.webp'
      : '/images/hero/story-poster.webp',
    fit: 'fullscreen',
    topSafeArea: 76,
    subjectOffsetX: 0.08,
    enabled: !staticMode,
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
        const scrollDist = isDesktop ? '+=250%' : '+=135%'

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
            },
          },
        })

        if (copyRef.current) {
          tl.to(
            copyRef.current,
            {
              opacity: 0,
              y: -24,
              duration: 0.28,
            },
            0.04
          )
        }

        if (scrollCueRef.current) {
          tl.to(
            scrollCueRef.current,
            {
              opacity: 0,
              y: 12,
              duration: 0.18,
            },
            0
          )
        }

        const validNotes = notesRef.current.filter(Boolean)
        if (isDesktop && validNotes.length) {
          validNotes.forEach((note, index) => {
            const startAt = 0.14 + index * 0.22
            tl.fromTo(
              note,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.14 },
              startAt
            ).to(
              note,
              { opacity: 0.28, y: -6, duration: 0.14 },
              Math.min(0.9, startAt + 0.24)
            )
          })
        }

        if (headlineRef.current) {
          tl.to(
            headlineRef.current,
            {
              y: isDesktop ? -28 : -10,
              opacity: isDesktop ? 0.35 : 0.75,
              duration: 0.2,
            },
            0.8
          )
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
        id="home"
        ref={sectionRef}
        className="studio-hero-backdrop relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[72px]"
      >
      {/* Full-screen edge-to-edge canvas stage */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={
            staticMode
              ? '/images/hero/experience-poster.webp'
              : '/images/hero/story-poster.webp'
          }
          alt="Strawberry swirl soft-serve ice cream cone with berries and cream ribbon"
          fetchPriority="high"
          decoding="async"
          className={`pointer-events-none absolute inset-x-0 bottom-0 top-[76px] h-[calc(100%-76px)] w-full object-cover transition-opacity duration-200 ${
            isFirstFrameReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <canvas
          ref={canvasRef}
          aria-label="Strawberry swirl soft-serve ice cream cone blooming with cream ribbon and fresh berries"
          className={`relative z-[1] h-full w-full transition-opacity duration-200 ${
            isFirstFrameReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Soft readability scrim behind foreground text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#E7B5AC]/75 via-transparent to-[#E5B3A9]/80 lg:w-[44%] lg:bg-gradient-to-r lg:from-[#E5B2A8]/65 lg:via-[#E5B2A8]/25 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-5 pt-3 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:px-12 lg:py-0">
        {/* Left editorial typography safe zone */}
        <div className="relative z-10 flex flex-1 flex-col justify-between lg:block lg:max-w-[330px] xl:max-w-[400px] 2xl:max-w-[440px]">
          <div className="max-w-md pt-1 lg:pt-0">
            <span className="eyebrow-pill mb-3 lg:mb-4">Small-Batch Creamery</span>

            <div ref={headlineRef}>
              <h1 className="text-[2.35rem] font-black uppercase leading-[0.92] tracking-tight text-cocoa sm:text-6xl lg:text-[3.35rem] xl:text-[4.2rem] 2xl:text-[4.65rem]">
                A LITTLE SCOOP
                <br />
                OF HAPPINESS.
              </h1>
            </div>
          </div>

          <div ref={copyRef} className="mt-auto pb-2 pt-4 lg:mt-6 lg:pb-0 lg:pt-0">
            <p className="max-w-sm text-sm leading-relaxed text-cocoa/85 sm:text-base lg:text-lg">
              Crafted with love. Served with a little magic.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-4">
              <Button href="#flavours" className="!px-5 !py-2.5 !text-sm sm:!px-7 sm:!py-3.5 sm:!text-base">
                Explore Flavours
              </Button>
              <Button
                href="#story"
                variant="outline"
                className="!border-cocoa/60 !bg-milk/70 !px-5 !py-2.5 !text-sm sm:!px-7 sm:!py-3.5 sm:!text-base"
              >
                Our Story
              </Button>
            </div>
          </div>
        </div>

        {/* Right margin: scroll-synced tasting notes (desktop) */}
        <aside
          aria-label="Signature notes"
          className="relative z-10 hidden w-[195px] flex-col gap-5 justify-self-end lg:flex xl:w-[225px]"
        >
          {HERO_TACTILE_NOTES.map((item, idx) => (
            <div
              key={item.label}
              ref={(el) => {
                notesRef.current[idx] = el
              }}
              className="rounded-2xl border border-cocoa/10 bg-milk/85 px-4 py-3.5 opacity-0 shadow-[0_10px_24px_-18px_rgba(73,52,47,0.3)]"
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
      <div
        ref={scrollCueRef}
        className="relative z-10 flex items-center justify-center pb-5 pt-1 sm:pb-7"
      >
        <a
          href="#story"
          className="group inline-flex flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-cocoa/75 transition-colors hover:text-cocoa"
        >
          <span>{staticMode ? 'Explore below' : 'Scroll to spin'}</span>
          <span
            aria-hidden="true"
            className="flex h-7 w-4 justify-center rounded-full border border-cocoa/40 bg-milk/55 p-1"
          >
            <span className="h-1.5 w-1 rounded-full bg-cocoa animate-scroll-dot" />
          </span>
        </a>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[2] h-14 bg-gradient-to-b from-transparent to-[#ECC5BF]/55"
      />
      </section>
    </div>
  )
}
