import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../animations/scrollAnimations.js'
import { getScoopSlotGeometry } from '../data/scoopBuilderConfig.js'

const preloadedUrls = new Set()

/**
 * Lazily preloads a single scoop video on hover/focus without eagerly fetching all 6 on page load.
 */
export function preloadScoopVideo(url) {
  if (typeof window === 'undefined' || !url || preloadedUrls.has(url)) return
  preloadedUrls.add(url)
  const link = document.createElement('link')
  link.rel = 'prefetch'
  link.as = 'video'
  link.href = url
  document.head.appendChild(link)
}

function isSafariWithoutVp9Alpha() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const isAppleWebKit = /AppleWebKit/i.test(ua) && !/Chrome|Chromium|Edg|Android/i.test(ua)
  const isIOS = /iPad|iPhone|iPod/i.test(ua)
  return isAppleWebKit || isIOS
}

function computeDropPhysics(u) {
  if (u <= 0.5) {
    const t = u / 0.5
    return {
      yPct: -42 * (1 - Math.pow(t, 2.2)),
      sx: 0.96 + 0.04 * t,
      sy: 1.05 - 0.05 * t,
      rot: -5 * (1 - t),
    }
  }
  if (u <= 0.65) {
    const t = (u - 0.5) / 0.15
    const s = Math.sin(t * Math.PI)
    return { yPct: 0.6 * s, sx: 1 + 0.1 * s, sy: 1 - 0.12 * s, rot: 0 }
  }
  if (u <= 0.85) {
    const t = (u - 0.65) / 0.2
    const s = Math.sin(t * Math.PI)
    return { yPct: -2.8 * s, sx: 1 - 0.03 * s, sy: 1 + 0.045 * s, rot: 0.8 * s }
  }
  const t = (u - 0.85) / 0.15
  const s = Math.sin(t * Math.PI)
  return { yPct: 0.3 * s, sx: 1 + 0.025 * s, sy: 1 - 0.03 * s, rot: 0 }
}

function verifyAlphaChannel(video) {
  try {
    const probe = document.createElement('canvas')
    probe.width = 8
    probe.height = 8
    const ctx = probe.getContext('2d')
    if (!ctx) return true
    ctx.clearRect(0, 0, 8, 8)
    ctx.drawImage(video, 0, 0, 8, 8)
    const pixel = ctx.getImageData(0, 0, 1, 1).data
    // Opaque black top-left corner means browser stripped WebM alpha
    if (pixel[3] >= 240 && pixel[0] < 18 && pixel[1] < 18 && pixel[2] < 18) {
      return false
    }
    return true
  } catch {
    return true
  }
}

/**
 * Plays a transparent VP9-alpha scoop-drop video aligned to the target stack slot.
 * Automatically falls back to a rAF-animated transparent WebP sprite if the browser
 * cannot decode transparent WebM (prevents opaque black rectangles), honours
 * prefers-reduced-motion, and cleanly tolerates React 19 StrictMode remounts.
 */
export default function ScoopVideo({ dropUid, flavour, baseId, targetIndex, onComplete }) {
  const videoRef = useRef(null)
  const fallbackImgRef = useRef(null)
  const finishedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const [mode, setMode] = useState(() => {
    if (prefersReducedMotion()) return 'reduced'
    if (isSafariWithoutVp9Alpha()) return 'fallback'
    return 'video'
  })
  const [videoVisible, setVideoVisible] = useState(false)

  const slot = getScoopSlotGeometry(baseId, targetIndex)

  const completeOnce = () => {
    if (finishedRef.current) return
    finishedRef.current = true
    onCompleteRef.current?.(dropUid)
  }

  // Hard ceiling timer so a stalled video never locks out further clicks
  useEffect(() => {
    const limit = mode === 'reduced' ? 140 : 1600
    const timer = window.setTimeout(() => {
      completeOnce()
    }, limit)
    return () => window.clearTimeout(timer)
  }, [mode, dropUid])

  // Manage video listeners, src, playback & clean buffer teardown safely under StrictMode
  useEffect(() => {
    const video = videoRef.current
    if (!video || mode !== 'video') return undefined
    let effectActive = true

    const handleLoaded = () => {
      if (!effectActive || finishedRef.current) return
      video.muted = true
      video.volume = 0

      if (!verifyAlphaChannel(video)) {
        setMode('fallback')
        return
      }

      setVideoVisible(true)
      video.play().catch(() => {
        if (effectActive) setMode('fallback')
      })
    }

    const handleEnded = () => {
      if (effectActive) completeOnce()
    }

    const handleErr = () => {
      if (effectActive && video.getAttribute('src')) {
        setMode('fallback')
      }
    }

    video.addEventListener('loadeddata', handleLoaded)
    video.addEventListener('ended', handleEnded)
    video.addEventListener('error', handleErr)

    if (video.getAttribute('src') !== flavour.dropVideo) {
      video.src = flavour.dropVideo
      video.load()
    } else if (video.readyState >= 2) {
      handleLoaded()
    }

    return () => {
      effectActive = false
      video.removeEventListener('loadeddata', handleLoaded)
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('error', handleErr)
      video.pause()
      video.removeAttribute('src')
    }
  }, [flavour.dropVideo, mode, dropUid])

  // Fallback rAF gravity + bounce physics using transparent WebP sprite
  useEffect(() => {
    if (mode !== 'fallback') return undefined
    const el = fallbackImgRef.current
    if (!el) return undefined

    let rafId = null
    const duration = 720
    const start = performance.now()

    const tick = (now) => {
      const u = Math.min(1, (now - start) / duration)
      const { yPct, sx, sy, rot } = computeDropPhysics(u)
      el.style.transform = `translate3d(-50%, ${yPct}%, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(
        3
      )}) rotate(${rot.toFixed(2)}deg)`
      if (u < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        completeOnce()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [mode, dropUid])

  if (mode === 'reduced') {
    return (
      <img
        src={flavour.scoopImage}
        alt=""
        style={{
          width: `${slot.widthPct}%`,
          bottom: `${slot.bottomPct}%`,
        }}
        className="pointer-events-none absolute left-1/2 z-[25] -translate-x-1/2 object-contain opacity-90"
      />
    )
  }

  if (mode === 'fallback') {
    return (
      <img
        ref={fallbackImgRef}
        src={flavour.scoopImage}
        alt=""
        style={{
          width: `${slot.widthPct}%`,
          bottom: `${slot.bottomPct}%`,
          transformOrigin: 'center bottom',
          transform: 'translate3d(-50%, -42%, 0)',
        }}
        className="pointer-events-none absolute left-1/2 z-[25] aspect-[380/360] object-contain will-change-transform"
      />
    )
  }

  return (
    <video
      ref={videoRef}
      src={flavour.dropVideo}
      muted
      playsInline
      controls={false}
      disablePictureInPicture
      preload="auto"
      style={{
        width: `${slot.videoWidthPct}%`,
        bottom: `${slot.videoBottomPct}%`,
      }}
      className={`pointer-events-none absolute left-1/2 z-[25] aspect-[460/560] -translate-x-1/2 object-contain ${
        videoVisible ? 'opacity-100' : 'opacity-0'
      }`}
    />
  )
}
