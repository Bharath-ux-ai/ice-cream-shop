import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'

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
        {/* Interactive Multi-Scoop Animated Cone Icon */}
        <div className="relative mb-4 grid h-40 w-36 place-items-center">
          {/* Playful celebratory sprinkles orbiting top */}
          <span
            aria-hidden="true"
            className={`absolute left-3 top-5 h-2 w-2 rounded-full bg-berry transition-all duration-500 ${
              scoop2Visible ? 'scale-100 opacity-90' : 'scale-0 opacity-0'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute right-4 top-8 h-2.5 w-1 rotate-45 rounded-full bg-pistachio transition-all duration-500 ${
              scoop3Visible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute left-6 top-14 h-2 w-1 -rotate-45 rounded-full bg-mango transition-all duration-500 ${
              scoop3Visible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
          />

          <svg viewBox="0 0 140 168" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="plConeGrad" x1="0" y1="0" x2="1" y2="0.2">
                <stop offset="0%" stopColor="#F6CF96" />
                <stop offset="55%" stopColor="#E3AC67" />
                <stop offset="100%" stopColor="#C1813E" />
              </linearGradient>
              <pattern id="plWaffle" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <path d="M 0 6 H 12 M 6 0 V 12" stroke="#AD6E2F" strokeWidth="1.3" opacity="0.48" />
              </pattern>
              <clipPath id="plConeClip">
                <path d="M 38 96 Q 70 105 102 96 L 73 160 Q 70 165 67 160 Z" />
              </clipPath>
            </defs>

            {/* Stage 3 Top Scoop: Pistachio + glossy Hot Fudge + Berry crown */}
            <g
              style={{
                transformOrigin: '70px 44px',
                transform: scoop3Visible ? 'translateY(0px) scale(1)' : 'translateY(-22px) scale(0.55)',
                opacity: scoop3Visible ? 1 : 0,
                transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 220ms ease-out',
              }}
            >
              <circle cx="70" cy="44" r="21" fill="#B8E08E" />
              <circle cx="62" cy="36" r="5" fill="#DBF2BF" opacity="0.7" />
              {/* Glossy hot fudge drizzle crown */}
              <path
                d="M 52 36 Q 70 18 88 36 Q 90 45 84 46 Q 79 44 77 52 Q 73 53 71 46 Q 66 44 63 51 Q 59 50 58 43 Q 53 42 52 36 Z"
                fill="#492C26"
              />
              {/* Ruby berry crown */}
              <circle cx="70" cy="22" r="6.5" fill="#F2557E" />
              <circle cx="68" cy="20" r="2" fill="#FFB5C5" />
            </g>

            {/* Stage 2 Mid Scoop: Vanilla / Mango cream */}
            <g
              style={{
                transformOrigin: '70px 67px',
                transform: scoop2Visible ? 'translateY(0px) scale(1)' : 'translateY(-20px) scale(0.65)',
                opacity: scoop2Visible ? 1 : 0,
                transition: 'transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 220ms ease-out',
              }}
            >
              <circle cx="70" cy="67" r="24" fill="#FFE8B6" />
              <ellipse cx="62" cy="59" rx="7" ry="4" fill="#FFFBF2" opacity="0.75" />
              <circle cx="57" cy="70" r="1.2" fill="#8C6B54" opacity="0.45" />
              <circle cx="79" cy="68" r="1.1" fill="#8C6B54" opacity="0.45" />
              <circle cx="71" cy="74" r="1.1" fill="#8C6B54" opacity="0.45" />
            </g>

            {/* Stage 1 Base Scoop: Strawberry pink swirl seated in cone */}
            <g
              style={{
                transformOrigin: '70px 92px',
                transform: scoop1Visible ? 'translateY(0px) scale(1)' : 'translateY(-16px) scale(0.75)',
                opacity: scoop1Visible ? 1 : 0,
                transition: 'transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 200ms ease-out',
              }}
            >
              <circle cx="70" cy="90" r="26.5" fill="#FFA8BC" />
              <circle cx="51" cy="96" r="7.5" fill="#FFA8BC" />
              <circle cx="89" cy="96" r="7.5" fill="#FFA8BC" />
              <ellipse cx="60" cy="80" rx="8" ry="4.5" fill="#FFD6DF" opacity="0.75" />
            </g>

            {/* Waffle Cone */}
            <path d="M 38 96 Q 70 105 102 96 L 73 160 Q 70 165 67 160 Z" fill="url(#plConeGrad)" />
            <rect x="34" y="92" width="72" height="75" fill="url(#plWaffle)" clipPath="url(#plConeClip)" />
            <path
              d="M 38 96 Q 70 105 102 96"
              fill="none"
              stroke="#FADCB0"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-berry/20 bg-white/80 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-berry shadow-sm">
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
