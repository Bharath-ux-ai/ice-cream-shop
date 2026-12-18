import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { prefersReducedMotion } from '../animations/scrollAnimations.js'
import {
  BASE_LAYOUT,
  TOPPING_ASSETS,
  TOPPING_ORDER,
  getScoopSlotGeometry,
} from '../data/scoopBuilderConfig.js'
import ScoopVideo from './ScoopVideo.jsx'

function ContainerLayer({ baseId, layer }) {
  const layout = BASE_LAYOUT[baseId] || BASE_LAYOUT.cup
  const isFront = layer === 'front'
  const src = isFront ? layout.frontImage : layout.backImage
  const zDepth = isFront ? '22px' : '-10px'

  return (
    <div
      style={{
        width: `${layout.containerWidthPct}%`,
        bottom: `${layout.containerBottomPct}%`,
        zIndex: isFront ? 30 : 10,
        transform: `translate3d(-50%, 0, ${zDepth})`,
        transformStyle: 'preserve-3d',
      }}
      className={`pointer-events-none absolute left-1/2 ${layout.aspectClass}`}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className={`h-full w-full select-none object-contain ${
          isFront ? 'drop-shadow-[0_18px_22px_rgba(73,52,47,0.22)]' : ''
        }`}
      />
    </div>
  )
}

function ToppingsOverlay({ toppings, topSlot }) {
  if (!topSlot || toppings.length === 0) return null

  const sortedToppings = toppings
    .slice()
    .sort((a, b) => TOPPING_ORDER.indexOf(a.id) - TOPPING_ORDER.indexOf(b.id))

  return (
    <div
      style={{
        width: `${topSlot.widthPct}%`,
        bottom: `${topSlot.bottomPct}%`,
        zIndex: 40,
        transform: 'translate3d(-50%, 0, 32px)',
        transformStyle: 'preserve-3d',
      }}
      className="pointer-events-none absolute left-1/2 aspect-[380/360] transition-all duration-300 ease-out"
      aria-hidden="true"
    >
      {sortedToppings.map((t, idx) => {
        const assetUrl = TOPPING_ASSETS[t.id]
        if (!assetUrl) return null
        return (
          <img
            key={t.id}
            src={assetUrl}
            alt=""
            draggable={false}
            style={{
              transform: `translate3d(0, 0, ${idx * 3}px)`,
            }}
            className="absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_4px_8px_rgba(73,52,47,0.18)]"
          />
        )
      })}
    </div>
  )
}

function StudioPlinth({ baseId, baseLayout }) {
  const isCone = baseId === 'cone'
  return (
    <div
      aria-hidden="true"
      style={{
        transform: 'translate3d(-50%, 0, -28px)',
        bottom: `${Math.max(1.2, baseLayout.containerBottomPct - 2.6)}%`,
      }}
      className="pointer-events-none absolute left-1/2 z-[4] flex w-full flex-col items-center"
    >
      {/* Subtle ceramic turntable pedestal beneath cups/tubs; hovering spotlight ellipse under cone tip */}
      {!isCone && (
        <div
          style={{ width: `${baseLayout.shadowWidthPct * 1.18}%` }}
          className="h-6 rounded-[100%] border border-cocoa/10 bg-gradient-to-b from-[#FFF9F2] via-[#F2E3DB] to-[#E2CCC2] shadow-[0_12px_22px_-8px_rgba(73,52,47,0.28)]"
        />
      )}
      <div
        style={{ width: `${baseLayout.shadowWidthPct * (isCone ? 1.15 : 0.96)}%` }}
        className={`h-3.5 rounded-full bg-cocoa/25 blur-[7px] ${isCone ? 'mt-0' : '-mt-3'}`}
      />
    </div>
  )
}

export default function ScoopStack({ baseId, scoops, toppings, pendingDrop, onDropComplete }) {
  const stageRef = useRef(null)
  const rigRef = useRef(null)
  const glareRef = useRef(null)
  const targetRotRef = useRef({ rx: 0, ry: 0 })
  const currentRotRef = useRef({ rx: 0, ry: 0 })
  const isDraggingRef = useRef(false)
  const dragOriginRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 })
  const [hasCustomOrbit, setHasCustomOrbit] = useState(false)

  const baseLayout = BASE_LAYOUT[baseId] || BASE_LAYOUT.cup
  const topSlot = scoops.length > 0 ? getScoopSlotGeometry(baseId, scoops.length - 1) : null
  const isEmpty = scoops.length === 0 && !pendingDrop
  const isDropping = Boolean(pendingDrop)

  // Spring-damped 60fps 3D stage controller (paused flat during active video drops & reduced motion)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const reduced = prefersReducedMotion()
    let rafId = null
    let startTs = performance.now()

    const tick = (now) => {
      const elapsed = (now - startTs) / 1000
      const curr = currentRotRef.current
      const tgt = targetRotRef.current

      let goalRx = tgt.rx
      let goalRy = tgt.ry

      if (reduced || isDropping) {
        goalRx = 0
        goalRy = 0
      } else if (!isDraggingRef.current && tgt.rx === 0 && tgt.ry === 0 && !isEmpty) {
        // Gentle idle studio showcase breathing when stacked scoops sit at rest
        goalRy = Math.sin(elapsed * 1.05) * 3.2
        goalRx = Math.cos(elapsed * 0.85) * 1.2
      }

      const damping = isDraggingRef.current ? 0.22 : 0.1
      curr.rx += (goalRx - curr.rx) * damping
      curr.ry += (goalRy - curr.ry) * damping

      if (rigRef.current) {
        rigRef.current.style.transform = `perspective(1100px) rotateX(${curr.rx.toFixed(
          2
        )}deg) rotateY(${curr.ry.toFixed(2)}deg)`
      }

      if (glareRef.current) {
        const gx = 50 + curr.ry * 2.1
        const gy = 38 - curr.rx * 2.4
        glareRef.current.style.background = `radial-gradient(circle at ${gx.toFixed(
          1
        )}% ${gy.toFixed(1)}%, rgba(255,252,247,0.58) 0%, rgba(255,244,234,0.18) 38%, rgba(240,196,204,0) 72%)`
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [isDropping, isEmpty])

  const handlePointerDown = (e) => {
    if (isDropping || prefersReducedMotion()) return
    isDraggingRef.current = true
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: targetRotRef.current.rx,
      ry: targetRotRef.current.ry,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e) => {
    if (isDropping || prefersReducedMotion()) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return

    if (isDraggingRef.current) {
      const dx = (e.clientX - dragOriginRef.current.x) / rect.width
      const dy = (e.clientY - dragOriginRef.current.y) / rect.height
      const nextRy = Math.max(-22, Math.min(22, dragOriginRef.current.ry + dx * 42))
      const nextRx = Math.max(-11, Math.min(11, dragOriginRef.current.rx - dy * 24))
      targetRotRef.current = { rx: nextRx, ry: nextRy }
      setHasCustomOrbit(true)
      return
    }

    if (e.pointerType === 'mouse' && !hasCustomOrbit) {
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      targetRotRef.current = {
        rx: -py * 8,
        ry: px * 15,
      }
    }
  }

  const handlePointerEnd = () => {
    isDraggingRef.current = false
  }

  const handlePointerLeave = () => {
    isDraggingRef.current = false
    if (!hasCustomOrbit) {
      targetRotRef.current = { rx: 0, ry: 0 }
    }
  }

  const handleResetAngle = (e) => {
    e.stopPropagation()
    isDraggingRef.current = false
    targetRotRef.current = { rx: 0, ry: 0 }
    setHasCustomOrbit(false)
  }

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto aspect-[4/5] w-full max-w-[320px] select-none overflow-hidden rounded-[1.75rem] border border-cocoa/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:max-w-[356px] cursor-grab active:cursor-grabbing touch-pan-y"
      style={{
        background:
          'linear-gradient(180deg, #FFF7EE 0%, #FCE5E6 66%, #F3D1D6 100%)',
      }}
      aria-live="polite"
    >
      {/* Dynamic softbox rim light reacting to 3D angle */}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(255,252,247,0.58) 0%, rgba(255,244,234,0.18) 38%, rgba(240,196,204,0) 72%)',
        }}
      />

      {/* Subtle studio tabletop horizon band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[24%] bg-gradient-to-t from-[#E8BFC6]/55 via-[#F3D1D6]/35 to-transparent"
      />

      {/* Empty state cue */}
      {isEmpty && (
        <div className="pointer-events-none absolute inset-x-4 top-6 z-[45] flex justify-center">
          <span className="rounded-full border border-cocoa/15 bg-milk/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa/75 shadow-sm backdrop-blur-sm">
            Select a flavour to drop scoop 1
          </span>
        </div>
      )}

      {/* Subtle 3D tilt indicator & reset button */}
      {!isEmpty && (
        <div className="absolute inset-x-3 bottom-3 z-[45] flex items-center justify-between pointer-events-none">
          <span className="rounded-full bg-milk/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa/60 backdrop-blur-sm">
            Drag to rotate 3D
          </span>
          {hasCustomOrbit && (
            <button
              type="button"
              onClick={handleResetAngle}
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-cocoa/15 bg-milk/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cocoa shadow-sm transition-colors hover:bg-strawberry/40"
            >
              <RotateCcw size={10} /> Reset
            </button>
          )}
        </div>
      )}

      {/* Real-time 3D multi-plane assembly rig */}
      <div
        ref={rigRef}
        className="relative h-full w-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg)',
        }}
      >
        <StudioPlinth baseId={baseId} baseLayout={baseLayout} />

        {/* 1. Photorealistic back rim & interior cavity */}
        <ContainerLayer baseId={baseId} layer="back" />

        {/* 2. Permanent stacked scoops nested along rising Z-depth planes */}
        {scoops.map((item, idx) => {
          const slot = getScoopSlotGeometry(baseId, idx)
          const zDepth = 4 + idx * 9
          return (
            <div
              key={item.uid}
              style={{
                width: `${slot.widthPct}%`,
                bottom: `${slot.bottomPct}%`,
                zIndex: 20 + idx,
                transform: `translate3d(-50%, 0, ${zDepth}px)`,
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute left-1/2 aspect-[380/360] transition-[bottom,width] duration-300 ease-out"
            >
              {/* Feathered warm cocoa-cream contact shadow nesting each scoop into the stack */}
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-[3%] left-1/2 h-5 w-[68%] -translate-x-1/2 rounded-full bg-cocoa/25 blur-[5px]"
                />
              )}
              <img
                src={item.flavour.scoopImage}
                alt={`${item.flavour.name} scoop ${idx + 1}`}
                draggable={false}
                className="relative h-full w-full select-none object-contain drop-shadow-[0_6px_10px_rgba(73,52,47,0.16)]"
              />
            </div>
          )
        })}

        {/* 3. Active dropping scoop WebM video aligned inside target Z-plane */}
        {pendingDrop && (
          <div
            style={{
              transform: `translate3d(0, 0, ${4 + pendingDrop.targetIndex * 9}px)`,
              transformStyle: 'preserve-3d',
            }}
            className="pointer-events-none absolute inset-0 z-[25]"
          >
            <ScoopVideo
              key={pendingDrop.uid}
              dropUid={pendingDrop.uid}
              flavour={pendingDrop.flavour}
              baseId={baseId}
              targetIndex={pendingDrop.targetIndex}
              onComplete={onDropComplete}
            />
          </div>
        )}

        {/* 4. Photorealistic front lip & exterior body occluding bottom scoop rim */}
        <ContainerLayer baseId={baseId} layer="front" />

        {/* 5. Photorealistic toppings floating cleanly on the top scoop dome */}
        <ToppingsOverlay toppings={toppings} topSlot={topSlot} />
      </div>
    </div>
  )
}
