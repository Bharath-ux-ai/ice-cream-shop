import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'
import { shopConfig } from '../data/shopConfig.js'

function getCraftStatus(pct) {
  if (pct >= 80) return 'Drizzling warm fudge & berry glaze...'
  if (pct >= 45) return 'Folding sun-ripened fruit swirls...'
  return 'Churning small-batch fresh cream...'
}

/**
 * Custom ice-cream-themed preloader: builds a layered 3-scoop cone in sync with
 * load readiness and exits with a scalloped melted-cream curtain sweep.
 */
export default function Preloader({ isReady, frameProgress = 0, onComplete }) {
  const overlayRef = useRef(null)
  const [displayPct, setDisplayPct] = useState(12)
  const [dismissed, setDismissed] = useState(false)
  const [exiting, setExiting] = useState(false)
  const pctRef = useRef(12)
  const tlRef = useRef(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Advance progress smoothly with incoming hero readiness
  useEffect(() => {
    if (dismissed || exiting) return
    const scaled = isReady
      ? Math.max(76, Math.min(99, Math.round(76 + frameProgress * 23)))
      : Math.max(18, Math.min(72, Math.round(18 + frameProgress * 54)))

    if (scaled > pctRef.current) {
      pctRef.current = scaled
      setDisplayPct(scaled)
    }
  }, [dismissed, exiting, frameProgress, isReady])

  // Trigger snappy scoop-top finish & melted cream curtain exit once ready (or safety timer)
  useEffect(() => {
    if (dismissed) return undefined

    const finish = () => {
      tlRef.current = null
      setDismissed(true)
      onCompleteRef.current?.()
    }

    const startExit = () => {
      if (tlRef.current) return
      setExiting(true)

      if (prefersReducedMotion() || !overlayRef.current) {
        pctRef.current = 100
        setDisplayPct(100)
        finish()
        return
      }

      const counter = { val: Math.max(pctRef.current, 68) }
      const tl = gsap.timeline({ onComplete: finish })
      tlRef.current = tl

      tl.to(counter, {
        val: 100,
        duration: 0.36,
        ease: 'power2.out',
        onUpdate: () => {
          const v = Math.round(counter.val)
          pctRef.current = v
          setDisplayPct(v)
        },
      }).to(
        overlayRef.current,
        {
          yPercent: -115,
          duration: 0.62,
          ease: 'power3.inOut',
        },
        '+=0.14'
      )
    }

    if (isReady) {
      startExit()
    }

    const fallbackTimer = window.setTimeout(() => {
      startExit()
    }, 950)

    return () => {
      window.clearTimeout(fallbackTimer)
      if (tlRef.current) {
        tlRef.current.kill()
        tlRef.current = null
      }
    }
  }, [dismissed, isReady])

  if (dismissed) return null

  const scoop1Visible = displayPct >= 10
  const scoop2Visible = displayPct >= 44
  const scoop3Visible = displayPct >= 76

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Loading MELT & MELLOW experience"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-cocoa ${
        exiting ? 'pointer-events-none' : ''
      }`}
      style={{
        background:
          'linear-gradient(155deg, #FFFBF7 0%, #FFE4EC 52%, #FFEDCC 100%)',
      }}
    >
      {/* Ambient sunlit pastel blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 top-12 h-64 w-64 rounded-full bg-pistachio/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 bottom-16 h-72 w-72 rounded-full bg-lavender/35 blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        {/* Brand Logo Picture Centerpiece with Animated Sprinkles */}
        <div className="relative mb-5 grid h-36 w-36 place-items-center sm:h-40 sm:w-40">
          <span
            aria-hidden="true"
            className={`absolute -left-2 top-3 h-2.5 w-2.5 rounded-full bg-berry transition-all duration-500 ${
              scoop1Visible ? 'scale-100 opacity-90' : 'scale-0 opacity-0'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute -right-2 top-6 h-3 w-1.5 rotate-45 rounded-full bg-pistachio transition-all duration-500 ${
              scoop2Visible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute bottom-4 -left-3 h-2.5 w-1.5 -rotate-45 rounded-full bg-mango transition-all duration-500 ${
              scoop3Visible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />
          <div className="h-32 w-32 overflow-hidden rounded-[2rem] border-2 border-white bg-milk shadow-[0_22px_45px_-16px_rgba(242,85,126,0.45)] sm:h-36 sm:w-36">
            <img
              src={shopConfig.logoImage}
              alt="MELT & MELLOW logo"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-berry/20 bg-white/85 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-berry shadow-sm">
          Small-Batch Creamery
        </span>

        <p className="mt-3 font-display text-3xl font-black tracking-tight text-cocoa sm:text-4xl">
          MELT &amp; MELLOW
        </p>
        <p className="mt-1 text-xs font-medium text-cocoa/70">
          {getCraftStatus(displayPct)}
        </p>

        {/* Glossy Berry Progress Pill & Oversized Percentage */}
        <div className="mt-6 w-56 sm:w-64">
          <div className="h-2 w-full overflow-hidden rounded-full border border-white/80 bg-white/75 p-[1px] shadow-inner">
            <div
              className="h-full origin-left rounded-full bg-gradient-to-r from-[#FF9DB4] via-berry to-mango transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${Math.max(0.06, displayPct / 100)})` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between px-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-cocoa/60">
            <span>Freshly Churned</span>
            <span className="font-display text-sm font-black text-cocoa tabular-nums">
              {String(displayPct).padStart(2, '0')}%
            </span>
          </div>
        </div>
      </div>

      {/* Scalloped melted-cream drip wave edge hanging below overlay for a signature wipe reveal */}
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[72px] left-0 right-0 h-[74px] w-full text-[#FFE7D4]"
      >
        <path
          fill="currentColor"
          d="M0,0 L1440,0 L1440,36 C1350,82 1260,8 1170,48 C1080,88 990,14 900,52 C810,86 720,10 630,48 C540,86 450,12 360,54 C270,88 180,14 90,46 C45,62 18,48 0,32 Z"
        />
      </svg>
    </div>
  )
}
