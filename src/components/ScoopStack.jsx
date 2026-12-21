import {
  BASE_LAYOUT,
  TOPPING_ASSETS,
  TOPPING_ORDER,
  getScoopSlotGeometry,
} from '../data/scoopBuilderConfig.js'
import ScoopVideo from './ScoopVideo.jsx'

export default function ScoopStack({ baseId, scoops, toppings, pendingDrop, onDropComplete }) {
  const baseLayout = BASE_LAYOUT[baseId] || BASE_LAYOUT.cup
  const topSlot = scoops.length > 0 ? getScoopSlotGeometry(baseId, scoops.length - 1) : null
  const isEmpty = scoops.length === 0 && !pendingDrop
  const isCone = baseId === 'cone'

  const sortedToppings =
    topSlot && toppings.length > 0
      ? toppings
          .slice()
          .sort((a, b) => TOPPING_ORDER.indexOf(a.id) - TOPPING_ORDER.indexOf(b.id))
      : []

  return (
    <div
      className="relative mx-auto aspect-[4/5] w-full max-w-[324px] select-none overflow-hidden rounded-[1.85rem] border border-[#F2557E]/20 shadow-[0_20px_42px_-24px_rgba(242,85,126,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] sm:max-w-[360px]"
      style={{
        background:
          'radial-gradient(circle at 50% 38%, #FFFDFB 0%, #FFE4EC 52%, #FFC4D3 100%)',
      }}
      aria-live="polite"
    >
      {/* Warm sunlit studio highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(255,255,255,0.72) 0%, rgba(255,237,204,0.22) 45%, rgba(255,181,197,0) 76%)',
        }}
      />

      {/* Luminous blush tabletop surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[25%] bg-gradient-to-t from-[#F79FB4]/45 via-[#FFD3DF]/30 to-transparent"
      />

      {/* Empty state cue */}
      {isEmpty && (
        <div className="pointer-events-none absolute inset-x-4 top-6 z-[45] flex justify-center">
          <span className="rounded-full border border-berry/25 bg-milk/95 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-cocoa shadow-sm">
            Select a flavour to drop scoop 1
          </span>
        </div>
      )}

      {/* Grounded porcelain studio plinth & soft contact shadow */}
      <div
        aria-hidden="true"
        style={{
          bottom: `${Math.max(1.2, baseLayout.containerBottomPct - 2.6)}%`,
        }}
        className="pointer-events-none absolute left-1/2 z-[4] flex w-full -translate-x-1/2 flex-col items-center"
      >
        {!isCone && (
          <div
            style={{ width: `${baseLayout.shadowWidthPct * 1.18}%` }}
            className="h-6 rounded-[100%] border border-cocoa/10 bg-gradient-to-b from-[#FFFDF9] via-[#FFEFE4] to-[#EED5CC] shadow-[0_12px_20px_-10px_rgba(59,35,30,0.28)]"
          />
        )}
        <div
          style={{
            width: `${baseLayout.shadowWidthPct * (isCone ? 1.18 : 1.0)}%`,
            background:
              'radial-gradient(ellipse at center, rgba(59,35,30,0.26) 0%, rgba(59,35,30,0) 72%)',
          }}
          className={`h-5 ${isCone ? 'mt-0' : '-mt-3'}`}
        />
      </div>

      {/* 1. Back container bowl */}
      <div
        style={{
          width: `${baseLayout.containerWidthPct}%`,
          bottom: `${baseLayout.containerBottomPct}%`,
          zIndex: 10,
        }}
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${baseLayout.aspectClass}`}
        aria-hidden="true"
      >
        <img
          src={baseLayout.backImage}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-contain"
        />
      </div>

      {/* 2. Permanent stacked scoops (vivid natural saturation + warm seated shadows) */}
      {scoops.map((item, idx) => {
        const slot = getScoopSlotGeometry(baseId, idx)
        return (
          <div
            key={item.uid}
            style={{
              width: `${slot.widthPct}%`,
              bottom: `${slot.bottomPct}%`,
              zIndex: 20 + idx,
            }}
            className="pointer-events-none absolute left-1/2 aspect-[380/360] -translate-x-1/2 transition-[bottom,width] duration-300 ease-out"
          >
            {idx > 0 && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(59,35,30,0.28) 0%, rgba(59,35,30,0) 70%)',
                }}
                className="absolute bottom-[2%] left-1/2 h-6 w-[74%] -translate-x-1/2"
              />
            )}
            <img
              src={item.flavour.scoopImage}
              alt={`${item.flavour.name} scoop ${idx + 1}`}
              draggable={false}
              className="relative h-full w-full select-none object-contain saturate-[1.08] contrast-[1.03]"
            />
          </div>
        )
      })}

      {/* 3. Active dropping scoop WebM video aligned over target scoop slot */}
      {pendingDrop && (
        <div className="pointer-events-none absolute inset-0 z-[25]">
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

      {/* 4. Front container lip & exterior body occluding scoop 0 cleanly */}
      <div
        style={{
          width: `${baseLayout.containerWidthPct}%`,
          bottom: `${baseLayout.containerBottomPct}%`,
          zIndex: 30,
        }}
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${baseLayout.aspectClass}`}
        aria-hidden="true"
      >
        <img
          src={baseLayout.frontImage}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-contain saturate-[1.08] contrast-[1.02]"
        />
      </div>

      {/* 5. Photorealistic toppings docked on top scoop crest */}
      {sortedToppings.length > 0 && topSlot && (
        <div
          style={{
            width: `${topSlot.widthPct}%`,
            bottom: `${topSlot.bottomPct}%`,
            zIndex: 40,
          }}
          className="pointer-events-none absolute left-1/2 aspect-[380/360] -translate-x-1/2 transition-[bottom,width] duration-300 ease-out"
          aria-hidden="true"
        >
          {sortedToppings.map((t) => {
            const assetUrl = TOPPING_ASSETS[t.id]
            if (!assetUrl) return null
            return (
              <img
                key={t.id}
                src={assetUrl}
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full select-none object-contain saturate-[1.1] contrast-[1.04]"
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
