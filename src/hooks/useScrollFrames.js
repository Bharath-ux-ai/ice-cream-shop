import { useCallback, useEffect, useRef, useState } from 'react'

// Shared per-sequence cache keyed by active variant path so remounts reuse loaded frames
// while keeping memory clean by evicting unused variants when switching breakpoints.
const sequenceStore = new Map()

export function isSlowConnection() {
  if (typeof navigator === 'undefined') return false
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (!conn) return false
  if (conn.saveData) return true
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g'
}

function buildFrameUrl(basePath, index, prefix = 'frame-', padLength = 3, extension = 'webp') {
  const padded = String(index).padStart(padLength, '0')
  return `${basePath}/${prefix}${padded}.${extension}`
}

function getOrCreateCache(key, total) {
  const existing = sequenceStore.get(key)
  if (existing && existing.total === total) {
    return existing
  }
  const entry = {
    total,
    frames: new Array(total).fill(null),
    statuses: new Array(total).fill('idle'), // 'idle' | 'loading' | 'loaded' | 'error'
    loadedCount: 0,
    errorCount: 0,
  }
  sequenceStore.set(key, entry)
  return entry
}

function yieldBackground() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => resolve(), { timeout: 60 })
    } else {
      window.setTimeout(resolve, 16)
    }
  })
}

function drawImagePass(
  ctx,
  image,
  cw,
  ch,
  fit = 'fullscreen',
  backgroundColor = 'transparent',
  alpha = 1,
  clearBg = true,
  topSafeArea = 0,
  subjectOffsetX = 0
) {
  if (!image || !image.naturalWidth || !image.naturalHeight || cw <= 0 || ch <= 0) return

  const iw = image.naturalWidth
  const ih = image.naturalHeight
  const topOffset = fit === 'fullscreen' ? Math.max(0, Math.min(ch * 0.25, topSafeArea)) : 0
  const availH = Math.max(1, ch - topOffset)

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'medium'

  if (fit === 'fullscreen') {
    const isPortrait = cw / ch < 1.15
    let scale
    if (isPortrait) {
      const subjectWidthRatio = 0.56
      scale = Math.min(availH / ih, cw / (iw * subjectWidthRatio))
    } else {
      const coverScale = Math.max(cw / iw, availH / ih)
      const maxHeightScale = (availH * 1.12) / ih
      scale = Math.min(coverScale, maxHeightScale)
    }

    const dw = iw * scale
    const dh = ih * scale
    const shiftPx = isPortrait ? 0 : cw * subjectOffsetX
    const dx = (cw - dw) * 0.5 + shiftPx
    const dy = isPortrait
      ? topOffset + (availH - dh) * 0.5
      : Math.max(topOffset, topOffset + (availH - dh) * 0.5)

    if (clearBg) {
      if (dy > 0) {
        ctx.drawImage(image, 0, 0, iw, 4, dx, 0, dw, dy + 2)
      }
      if (dy + dh < ch) {
        ctx.drawImage(image, 0, ih - 4, iw, 4, dx, dy + dh - 2, dw, ch - (dy + dh) + 2)
      }
      if (dx > 0) {
        if (dy > 0) {
          ctx.drawImage(image, 0, 0, 4, 4, 0, 0, dx + 2, dy + 2)
        }
        ctx.drawImage(image, 0, 0, 4, ih, 0, dy, dx + 2, dh)
        if (dy + dh < ch) {
          ctx.drawImage(image, 0, ih - 4, 4, 4, 0, dy + dh - 2, dx + 2, ch - (dy + dh) + 2)
        }
      }
      if (dx + dw < cw) {
        const rightW = cw - (dx + dw) + 2
        const rightX = dx + dw - 2
        if (dy > 0) {
          ctx.drawImage(image, iw - 4, 0, 4, 4, rightX, 0, rightW, dy + 2)
        }
        ctx.drawImage(image, iw - 4, 0, 4, ih, rightX, dy, rightW, dh)
        if (dy + dh < ch) {
          ctx.drawImage(image, iw - 4, ih - 4, 4, 4, rightX, dy + dh - 2, rightW, ch - (dy + dh) + 2)
        }
      }
    }
    ctx.drawImage(image, dx, dy, dw, dh)
    ctx.restore()
    return
  }

  const useCover = fit === 'cover'
  const scale = useCover ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih)

  const dw = iw * scale
  const dh = ih * scale
  const dx = (cw - dw) * 0.5
  const dy = (ch - dh) * 0.5

  const coversCanvas = dx <= 0.5 && dy <= 0.5 && dw >= cw - 0.5 && dh >= ch - 0.5

  if (clearBg) {
    if (backgroundColor && backgroundColor !== 'transparent') {
      if (!coversCanvas) {
        ctx.fillStyle = backgroundColor
        ctx.fillRect(0, 0, cw, ch)
      }
    } else if (!coversCanvas) {
      ctx.clearRect(0, 0, cw, ch)
    }
  }

  ctx.drawImage(image, dx, dy, dw, dh)
  ctx.restore()
}

export default function useScrollFrames({
  basePath,
  mobileBasePath,
  frameCount,
  mobileFrameCount,
  initialFrames = 12,
  filePrefix = 'frame-',
  padLength = 3,
  extension = 'webp',
  posterSrc,
  fit = 'contain',
  topSafeArea = 0,
  subjectOffsetX = 0,
  backgroundColor = 'transparent',
  mobileBreakpoint = 768,
  maxDpr = 1.75,
  mobileMaxDpr = 1.25,
  enabled = true,
  deferSequence = false,
  onFirstFrame,
  onInitialReady,
  onProgress,
}) {
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const cacheRef = useRef(null)
  const posterImgRef = useRef(null)
  const currentFrameRef = useRef(0)
  const targetFloatRef = useRef(0)
  const smoothFloatRef = useRef(0)
  const lastTickTimeRef = useRef(0)
  const lastDrawnKeyRef = useRef('')
  const rafIdRef = useRef(null)
  const resizeRafRef = useRef(null)
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 })
  const firstFrameFiredRef = useRef(false)
  const initialReadyFiredRef = useRef(false)

  const onFirstFrameRef = useRef(onFirstFrame)
  const onInitialReadyRef = useRef(onInitialReady)
  const onProgressRef = useRef(onProgress)
  onFirstFrameRef.current = onFirstFrame
  onInitialReadyRef.current = onInitialReady
  onProgressRef.current = onProgress

  const [isMobileVariant, setIsMobileVariant] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < mobileBreakpoint
  })
  const [isFirstFrameReady, setIsFirstFrameReady] = useState(false)
  const [isInitialBatchReady, setIsInitialBatchReady] = useState(false)
  const [slowNetwork] = useState(() => isSlowConnection())

  const activeBasePath = isMobileVariant && mobileBasePath ? mobileBasePath : basePath
  const activeFrameCount = isMobileVariant && mobileFrameCount ? mobileFrameCount : frameCount
  const sequenceEnabled = enabled && !slowNetwork

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia(`(max-width: ${mobileBreakpoint - 1}px)`)
    const update = () => setIsMobileVariant(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [mobileBreakpoint])

  // Evict inactive variant cache when breakpoint toggles to keep memory bounded
  useEffect(() => {
    if (!basePath || !mobileBasePath || basePath === mobileBasePath) return
    const inactivePath = isMobileVariant ? basePath : mobileBasePath
    const inactiveEntry = sequenceStore.get(inactivePath)
    if (inactiveEntry) {
      inactiveEntry.frames.forEach((img) => {
        if (img) img.src = ''
      })
      sequenceStore.delete(inactivePath)
    }
  }, [basePath, isMobileVariant, mobileBasePath])

  const getContext = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const needsAlpha = fit === 'contain' && backgroundColor === 'transparent'
    if (!ctxRef.current || ctxRef.current.canvas !== canvas) {
      ctxRef.current = canvas.getContext('2d', {
        alpha: needsAlpha,
      })
    }
    return ctxRef.current
  }, [backgroundColor, fit])

  const findBestAvailableImage = useCallback((targetIdx) => {
    const cache = cacheRef.current
    if (cache && cache.total > 0) {
      const { frames, statuses, total } = cache
      const clamped = Math.max(0, Math.min(total - 1, targetIdx))
      if (statuses[clamped] === 'loaded' && frames[clamped]?.naturalWidth > 0) {
        return { img: frames[clamped], resolvedIndex: clamped }
      }
      for (let offset = 1; offset < total; offset += 1) {
        const prev = clamped - offset
        if (prev >= 0 && statuses[prev] === 'loaded' && frames[prev]?.naturalWidth > 0) {
          return { img: frames[prev], resolvedIndex: prev }
        }
        const next = clamped + offset
        if (next < total && statuses[next] === 'loaded' && frames[next]?.naturalWidth > 0) {
          return { img: frames[next], resolvedIndex: next }
        }
      }
    }
    if (posterImgRef.current?.naturalWidth > 0) {
      return { img: posterImgRef.current, resolvedIndex: -1 }
    }
    return null
  }, [])

  // Supports continuous sub-frame alpha cross-blending for liquid 60/120fps playback
  const drawFloatFrameNow = useCallback(
    (floatIndex, force = false) => {
      const { width, height, dpr } = sizeRef.current
      if (width <= 0 || height <= 0) return false

      const cache = cacheRef.current
      const maxIdx = cache && cache.total > 0 ? cache.total - 1 : 0
      const clamped = Math.max(0, Math.min(maxIdx, floatIndex))
      const idxA = Math.floor(clamped)
      const idxB = Math.min(maxIdx, idxA + 1)
      const frac = clamped - idxA

      const primaryIdx = frac >= 0.94 ? idxB : idxA
      const blendNeeded = frac > 0.06 && frac < 0.94 && idxA !== idxB

      const bestA = findBestAvailableImage(primaryIdx)
      if (!bestA) return false

      const bestB = blendNeeded ? findBestAvailableImage(idxB) : null
      const canBlend = Boolean(bestB && bestB.resolvedIndex !== bestA.resolvedIndex)
      const quantFrac = canBlend ? Math.round(frac * 50) : 0

      const drawKey = `${activeBasePath}:${bestA.resolvedIndex}->${canBlend ? bestB.resolvedIndex : -1}:${quantFrac}:${width}x${height}@${dpr}:${topSafeArea}:${subjectOffsetX}`
      if (!force && lastDrawnKeyRef.current === drawKey) {
        return true
      }

      const ctx = getContext()
      if (!ctx) return false

      drawImagePass(ctx, bestA.img, width, height, fit, backgroundColor, 1, true, topSafeArea, subjectOffsetX)
      if (canBlend) {
        drawImagePass(ctx, bestB.img, width, height, fit, backgroundColor, frac, false, topSafeArea, subjectOffsetX)
      }

      lastDrawnKeyRef.current = drawKey

      if (!firstFrameFiredRef.current) {
        firstFrameFiredRef.current = true
        setIsFirstFrameReady(true)
        onFirstFrameRef.current?.()
      }
      return true
    },
    [activeBasePath, backgroundColor, findBestAvailableImage, fit, getContext, subjectOffsetX, topSafeArea]
  )

  const syncCanvasResolution = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return false
    const rect = canvas.getBoundingClientRect()
    const width = Math.max(1, Math.round(rect.width))
    const height = Math.max(1, Math.round(rect.height))

    const prev = sizeRef.current
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    const dpr = Math.min(rawDpr, isMobileVariant ? mobileMaxDpr : maxDpr)

    if (
      prev.width > 0 &&
      Math.abs(width - prev.width) < 2 &&
      Math.abs(height - prev.height) < 2 &&
      prev.dpr === dpr
    ) {
      return false
    }

    const targetW = Math.round(width * dpr)
    const targetH = Math.round(height * dpr)

    if (canvas.width !== targetW || canvas.height !== targetH || prev.dpr !== dpr) {
      canvas.width = targetW
      canvas.height = targetH
      sizeRef.current = { width, height, dpr }
      const ctx = getContext()
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      return true
    }

    sizeRef.current = { width, height, dpr }
    return false
  }, [getContext, isMobileVariant, maxDpr, mobileMaxDpr])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const handleResize = () => {
      if (resizeRafRef.current !== null) return
      resizeRafRef.current = requestAnimationFrame(() => {
        resizeRafRef.current = null
        const changed = syncCanvasResolution()
        if (changed || lastDrawnKeyRef.current === '') {
          drawFloatFrameNow(smoothFloatRef.current, true)
        }
      })
    }

    syncCanvasResolution()
    drawFloatFrameNow(smoothFloatRef.current, true)

    let observer
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(handleResize)
      observer.observe(canvas)
    }
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      if (resizeRafRef.current !== null) {
        cancelAnimationFrame(resizeRafRef.current)
        resizeRafRef.current = null
      }
      if (observer) observer.disconnect()
      window.removeEventListener('resize', handleResize)
    }
  }, [drawFloatFrameNow, syncCanvasResolution])

  // Priority 1: Immediate poster load (zero blocking)
  useEffect(() => {
    if (!posterSrc) return undefined
    let cancelled = false
    const img = new Image()
    img.decoding = 'async'
    img.fetchPriority = 'high'

    const onPosterReady = async () => {
      if (cancelled || !img.naturalWidth) return
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {})
      }
      if (cancelled) return
      posterImgRef.current = img
      syncCanvasResolution()
      if (!cacheRef.current || cacheRef.current.loadedCount === 0) {
        drawFloatFrameNow(smoothFloatRef.current, true)
      }
      if (!sequenceEnabled && !initialReadyFiredRef.current) {
        initialReadyFiredRef.current = true
        setIsInitialBatchReady(true)
        onInitialReadyRef.current?.()
      }
    }

    img.onload = onPosterReady
    img.src = posterSrc

    return () => {
      cancelled = true
    }
  }, [drawFloatFrameNow, posterSrc, sequenceEnabled, syncCanvasResolution])

  // Priority 2 & 3: Staged preload (first 10-15 frames) + scroll-prioritized background loader
  useEffect(() => {
    if (!activeBasePath || activeFrameCount <= 0 || !sequenceEnabled) {
      return undefined
    }

    let cancelled = false
    const total = activeFrameCount
    const cache = getOrCreateCache(activeBasePath, total)
    cacheRef.current = cache
    lastDrawnKeyRef.current = ''

    for (let i = 0; i < total; i += 1) {
      if (cache.statuses[i] === 'loading') {
        cache.statuses[i] = 'idle'
      }
    }

    if (cache.statuses[0] === 'loaded') {
      syncCanvasResolution()
      drawFloatFrameNow(smoothFloatRef.current, true)
    }

    if (deferSequence) {
      return () => {
        cancelled = true
      }
    }

    const warmTarget = Math.min(total, Math.max(10, Math.min(15, initialFrames)))
    const anchorStride = Math.max(4, Math.round(total / 10))
    const concurrency = isMobileVariant ? 2 : 3

    const emitWarmProgress = () => {
      const doneWarm = cache.frames
        .slice(0, warmTarget)
        .filter((_, idx) => cache.statuses[idx] === 'loaded' || cache.statuses[idx] === 'error').length
      const warmRatio = warmTarget > 0 ? doneWarm / warmTarget : 1
      onProgressRef.current?.(warmRatio)

      if (doneWarm >= warmTarget && !initialReadyFiredRef.current) {
        initialReadyFiredRef.current = true
        setIsInitialBatchReady(true)
        onInitialReadyRef.current?.()
      }
    }

    const loadFrame = (index) =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve()
          return
        }
        const st = cache.statuses[index]
        if (st === 'loaded' || st === 'loading' || st === 'error') {
          resolve()
          return
        }

        cache.statuses[index] = 'loading'
        const img = new Image()
        img.decoding = 'async'
        if (index < 3) {
          img.fetchPriority = 'high'
        }

        const handleFailure = () => {
          if (cancelled) {
            resolve()
            return
          }
          cache.statuses[index] = 'error'
          cache.errorCount += 1
          emitWarmProgress()
          resolve()
        }

        img.onload = async () => {
          if (cancelled || !img.naturalWidth) {
            if (!cancelled) handleFailure()
            else resolve()
            return
          }
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {})
          }
          if (cancelled) {
            resolve()
            return
          }
          cache.frames[index] = img
          cache.statuses[index] = 'loaded'
          cache.loadedCount += 1

          if (index === 0 || Math.abs(index - currentFrameRef.current) <= 1) {
            syncCanvasResolution()
            drawFloatFrameNow(smoothFloatRef.current, true)
          }

          emitWarmProgress()
          resolve()
        }

        img.onerror = handleFailure
        img.src = buildFrameUrl(activeBasePath, index, filePrefix, padLength, extension)
      })

    const pickNextFrame = () => {
      const statuses = cache.statuses

      for (let i = 0; i < warmTarget; i += 1) {
        if (statuses[i] === 'idle') return i
      }

      const center = Math.max(0, Math.min(total - 1, currentFrameRef.current))
      for (let dist = 0; dist <= 12; dist += 1) {
        const ahead = center + dist
        if (ahead < total && statuses[ahead] === 'idle') return ahead
        if (dist > 0 && dist <= 3) {
          const behind = center - dist
          if (behind >= 0 && statuses[behind] === 'idle') return behind
        }
      }

      for (let i = anchorStride; i < total; i += anchorStride) {
        if (statuses[i] === 'idle') return i
      }

      for (let i = warmTarget; i < total; i += 1) {
        if (statuses[i] === 'idle') return i
      }

      return -1
    }

    const run = async () => {
      await loadFrame(0)
      if (cancelled) return

      const warmWorker = async () => {
        while (!cancelled) {
          let nextWarm = -1
          for (let i = 0; i < warmTarget; i += 1) {
            if (cache.statuses[i] === 'idle') {
              nextWarm = i
              break
            }
          }
          if (nextWarm === -1) break
          await loadFrame(nextWarm)
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(concurrency, Math.max(1, warmTarget - 1)) }, warmWorker)
      )
      emitWarmProgress()
      if (cancelled || total <= warmTarget) return

      const bgWorker = async () => {
        while (!cancelled) {
          const nextIdx = pickNextFrame()
          if (nextIdx === -1) break
          await loadFrame(nextIdx)
          if (!cancelled) {
            await yieldBackground()
          }
        }
      }

      await Promise.all(Array.from({ length: concurrency }, bgWorker))
    }

    run()

    return () => {
      cancelled = true
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
    }
  }, [
    activeBasePath,
    activeFrameCount,
    deferSequence,
    drawFloatFrameNow,
    extension,
    filePrefix,
    initialFrames,
    isMobileVariant,
    padLength,
    sequenceEnabled,
    syncCanvasResolution,
  ])

  // Continuous time-normalized interpolation loop for silky 60/120fps motion
  const scheduleSmoothTick = useCallback(() => {
    if (rafIdRef.current !== null) return

    lastTickTimeRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now()

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTickTimeRef.current) / 1000))
      lastTickTimeRef.current = now

      const target = targetFloatRef.current
      const current = smoothFloatRef.current
      const diff = target - current

      if (Math.abs(diff) < 0.01) {
        smoothFloatRef.current = target
        drawFloatFrameNow(target, false)
        rafIdRef.current = null
        return
      }

      const factor = 1 - Math.pow(1 - 0.24, dt * 60)
      smoothFloatRef.current = current + diff * factor
      drawFloatFrameNow(smoothFloatRef.current, false)
      rafIdRef.current = requestAnimationFrame(tick)
    }

    rafIdRef.current = requestAnimationFrame(tick)
  }, [drawFloatFrameNow])

  const renderFrame = useCallback(
    (index) => {
      const total = sequenceEnabled ? activeFrameCount : 1
      const clamped = Math.max(0, Math.min(Math.max(0, total - 1), index))
      targetFloatRef.current = clamped
      currentFrameRef.current = Math.round(clamped)
      scheduleSmoothTick()
    },
    [activeFrameCount, scheduleSmoothTick, sequenceEnabled]
  )

  const renderProgress = useCallback(
    (scrollProgress) => {
      const total = sequenceEnabled ? activeFrameCount : 1
      const clampedP = Math.max(0, Math.min(1, scrollProgress))
      const floatIdx = clampedP * Math.max(0, total - 1)
      renderFrame(floatIdx)
    },
    [activeFrameCount, renderFrame, sequenceEnabled]
  )

  return {
    canvasRef,
    isFirstFrameReady,
    isInitialBatchReady,
    isMobileVariant,
    isLowBandwidthFallback: slowNetwork,
    totalFrames: sequenceEnabled ? activeFrameCount : 1,
    renderFrame,
    renderProgress,
  }
}
