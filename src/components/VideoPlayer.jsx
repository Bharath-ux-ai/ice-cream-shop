import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../animations/scrollAnimations.js'
import { isSlowConnection } from '../hooks/useScrollFrames.js'

/**
 * Reusable silent video player with lazy near-viewport attachment,
 * offscreen pause, slow-network poster fallback, and zero audio.
 */
export default function VideoPlayer({
  src,
  poster,
  alt = '',
  fit = 'cover', // 'cover' | 'contain'
  autoPlay = true,
  loop = true,
  className = '',
}) {
  const videoRef = useRef(null)
  const containerRef = useRef(null)
  const inViewRef = useRef(false)
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion())
  const [slowNetwork] = useState(() => isSlowConnection())

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Defer attaching video stream until near viewport so initial load stays light
  useEffect(() => {
    const el = containerRef.current
    if (!el || reducedMotion || slowNetwork || failed) return undefined
    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideo(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadVideo(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [failed, reducedMotion, slowNetwork])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldLoadVideo || reducedMotion || slowNetwork || failed) return undefined

    video.muted = true
    video.defaultMuted = true
    video.volume = 0

    if (!autoPlay || typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inViewRef.current = entry.isIntersecting
          if (!video) return
          video.muted = true
          video.volume = 0
          if (entry.isIntersecting) {
            video.play().catch(() => {})
          } else {
            video.pause()
          }
        })
      },
      { threshold: 0.1 }
    )

    observer.observe(containerRef.current || video)
    return () => observer.disconnect()
  }, [autoPlay, failed, reducedMotion, shouldLoadVideo, slowNetwork])

  const fitCls = fit === 'contain' ? 'object-contain' : 'object-cover'
  const showVideo = Boolean(src) && shouldLoadVideo && !failed && !reducedMotion && !slowNetwork

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <img
        className={`pointer-events-none absolute inset-0 h-full w-full ${fitCls} transition-opacity duration-300 ${
          showVideo && playing ? 'opacity-0' : 'opacity-100'
        }`}
        src={poster}
        alt={alt}
        loading="lazy"
      />
      {showVideo && (
        <video
          ref={videoRef}
          className={`relative z-[1] h-full w-full ${fitCls}`}
          src={src}
          poster={poster}
          muted
          playsInline
          autoPlay={autoPlay}
          loop={loop}
          controls={false}
          disablePictureInPicture
          preload="auto"
          aria-label={alt || undefined}
          onLoadedMetadata={(e) => {
            e.currentTarget.muted = true
            e.currentTarget.volume = 0
          }}
          onCanPlay={(e) => {
            if (autoPlay && inViewRef.current) {
              e.currentTarget.muted = true
              e.currentTarget.volume = 0
              e.currentTarget.play().catch(() => {})
            }
          }}
          onPlaying={(e) => {
            e.currentTarget.muted = true
            e.currentTarget.volume = 0
            setPlaying(true)
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
