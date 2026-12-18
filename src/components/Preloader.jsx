import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../animations/scrollAnimations.js'

/**
 * Branded pastel preloader that exits as soon as the hero first frame
 * is painted, never blocking on full frame sequence downloads and resilient
 * to React StrictMode remounts.
 */
export default function Preloader({ isReady, frameProgress = 0, onComplete }) {
  const overlayRef = useRef(null)
  const [displayPct, setDisplayPct] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  const [exiting, setExiting] = useState(false)
  const pctRef = useRef(0)
  const tlRef = useRef(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Update visual progress bar independently without touching exit timeline
  useEffect(() => {
    if (dismissed || exiting) return
    const scaled = isReady
      ? Math.max(70, Math.min(99, Math.round(70 + frameProgress * 120)))
      : Math.min(65, Math.round(frameProgress * 180))

    if (scaled > pctRef.current) {
      pctRef.current = scaled
      setDisplayPct(scaled)
    }
  }, [dismissed, exiting, frameProgress, isReady])

  // Trigger clean exit once hero first frame is ready (or safety timer fires)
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

      const counter = { val: Math.max(pctRef.current, 72) }
      const tl = gsap.timeline({ onComplete: finish })
      tlRef.current = tl

      tl.to(counter, {
        val: 100,
        duration: 0.22,
        ease: 'power2.out',
        onUpdate: () => {
          const v = Math.round(counter.val)
          pctRef.current = v
          setDisplayPct(v)
        },
      }).to(
        overlayRef.current,
        {
          yPercent: -100,
          opacity: 0,
          duration: 0.48,
          ease: 'power3.inOut',
        },
        '+=0.04'
      )
    }

    if (isReady) {
      startExit()
    }

    const fallbackTimer = window.setTimeout(() => {
      startExit()
    }, 900)

    return () => {
      window.clearTimeout(fallbackTimer)
      if (tlRef.current) {
        tlRef.current.kill()
        tlRef.current = null
      }
    }
  }, [dismissed, isReady])

  if (dismissed) return null

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Loading MELT & MELLOW experience"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-milk px-6 text-cocoa ${
        exiting ? 'pointer-events-none' : ''
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #FFF3DF 0%, #FFFAF5 58%, #F8C9D0 135%)',
      }}
    >
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-vanilla shadow-[0_14px_30px_-14px_rgba(73,52,47,0.3)] animate-scoop-pulse">
          <img src="/images/brand/logo-mark.svg" alt="" className="h-10 w-10" />
        </div>

        <p className="font-display text-3xl font-black tracking-tight sm:text-4xl">
          MELT &amp; MELLOW
        </p>
        <p className="mt-2 text-xs font-medium uppercase tracking-[0.26em] text-cocoa/60">
          Happiness, One Scoop at a Time
        </p>

        <div className="mt-8 w-52 sm:w-64">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-cocoa/12">
            <div
              className="h-full origin-left rounded-full bg-cocoa transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${Math.max(0.04, displayPct / 100)})` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/55 tabular-nums">
            <span>Churning</span>
            <span>{String(displayPct).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
