import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Minus, Plus, ShoppingBag, Sparkles, X } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import Button from '../components/Button.jsx'
import ScoopStack from '../components/ScoopStack.jsx'
import { preloadScoopVideo } from '../components/ScoopVideo.jsx'
import { flavours, flavourCategories } from '../data/flavours.js'
import { STAGE_CONFIG, TOPPING_ASSETS, BASE_LAYOUT } from '../data/scoopBuilderConfig.js'
import { shopConfig } from '../data/shopConfig.js'
import { useCart } from '../context/CartContext.jsx'
import {
  gsap,
  ScrollTrigger,
  createScrollReveal,
  prefersReducedMotion,
} from '../animations/scrollAnimations.js'

function FlavourCard({ flavour }) {
  const [formatId, setFormatId] = useState('cup')
  const [justAdded, setJustAdded] = useState(false)
  const { addItem } = useCart()

  const selectedFormat = shopConfig.formats.find((f) => f.id === formatId) || shopConfig.formats[0]
  const unitPrice = flavour.price + selectedFormat.priceDelta

  const handleAdd = () => {
    addItem({
      key: `${flavour.id}:${selectedFormat.id}`,
      name: flavour.name,
      subtitle: selectedFormat.label,
      image: flavour.image,
      unitPrice,
    })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-cocoa/10 bg-milk shadow-[0_14px_34px_-26px_rgba(59,35,30,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-24px_rgba(242,85,126,0.35)]">
      <div className={`relative aspect-square overflow-hidden ${flavour.tint}`}>
        <img
          src={flavour.image}
          alt={flavour.name}
          loading="lazy"
          className="h-full w-full object-cover saturate-[1.08] contrast-[1.03] transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          onError={(e) => {
            e.currentTarget.src = flavour.fallbackImage
          }}
        />
        <span className="absolute left-4 top-4 rounded-full bg-milk/95 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-cocoa shadow-sm">
          {flavour.number}
        </span>
        {flavour.tags[0] && (
          <span className="absolute right-4 top-4 rounded-full bg-berry px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
            {flavour.tags[0]}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cocoa/55">
              {flavour.profile}
            </p>
            <h3 className="mt-1.5 text-2xl font-bold tracking-tight">{flavour.name}</h3>
          </div>
          <p className="font-display text-xl font-black text-cocoa tabular-nums">
            {shopConfig.currency}
            {unitPrice}
          </p>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-cocoa/75 sm:text-base">{flavour.note}</p>

        <div
          className="mt-5 flex flex-wrap gap-1.5"
          role="group"
          aria-label={`Serving size for ${flavour.name}`}
        >
          {shopConfig.formats.map((f) => {
            const active = f.id === formatId
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormatId(f.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-cocoa text-milk'
                    : 'border border-cocoa/15 bg-vanilla/75 text-cocoa/85 hover:bg-vanilla'
                }`}
              >
                {f.id === 'cup' ? 'Cup' : f.id === 'cone' ? 'Waffle Cone' : '500ml Tub'}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-cocoa/10 pt-4">
          <span className="text-[11px] font-medium text-cocoa/60">{flavour.allergens}</span>
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
              justAdded
                ? 'bg-pistachio text-cocoa shadow-sm'
                : 'bg-gradient-to-b from-[#FF8FA8] to-[#F2557E] text-white shadow-[0_8px_18px_-8px_rgba(242,85,126,0.65)] hover:brightness-105'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={14} /> Added
              </>
            ) : (
              <>
                <Plus size={14} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

function CustomScoopBuilder() {
  const { addItem, openDrawer } = useCart()
  const nextUidRef = useRef(1)
  const pendingDropRef = useRef(null)
  const committedUidsRef = useRef(new Set())
  const [baseId, setBaseId] = useState('cup')
  // Starts empty inside the cup as specified; drops fill slots 0 -> 1 -> 2
  const [selectedScoops, setSelectedScoops] = useState([])
  const selectedScoopsRef = useRef(selectedScoops)
  selectedScoopsRef.current = selectedScoops
  const [pendingDrop, setPendingDrop] = useState(null)
  const [selectedToppings, setSelectedToppings] = useState([])
  const [addedFeedback, setAddedFeedback] = useState(false)

  const base = shopConfig.formats.find((f) => f.id === baseId) || shopConfig.formats[0]
  const isDropping = Boolean(pendingDrop)
  const isFull = selectedScoops.length >= STAGE_CONFIG.maxScoops

  const handleSelectFlavour = useCallback((flavour) => {
    // Synchronous ref check prevents duplicate queues from rapid taps or React StrictMode
    if (pendingDropRef.current || selectedScoopsRef.current.length >= STAGE_CONFIG.maxScoops) {
      return
    }
    const uid = nextUidRef.current
    nextUidRef.current += 1
    const drop = {
      uid,
      flavour,
      targetIndex: selectedScoopsRef.current.length,
    }
    pendingDropRef.current = drop
    setPendingDrop(drop)
  }, [])

  const handleDropComplete = useCallback((completedUid) => {
    const activeDrop = pendingDropRef.current
    if (!activeDrop) return
    if (completedUid != null && activeDrop.uid !== completedUid) return
    if (committedUidsRef.current.has(activeDrop.uid)) return

    committedUidsRef.current.add(activeDrop.uid)
    pendingDropRef.current = null

    setPendingDrop(null)
    setSelectedScoops((prev) => {
      if (
        prev.length >= STAGE_CONFIG.maxScoops ||
        prev.some((s) => s.uid === activeDrop.uid)
      ) {
        return prev
      }
      return [...prev, { uid: activeDrop.uid, flavour: activeDrop.flavour }]
    })
  }, [])

  const removeLastOfFlavour = (flavourId) => {
    if (isDropping) return
    setSelectedScoops((prev) => {
      const idx = prev.map((s) => s.flavour.id).lastIndexOf(flavourId)
      if (idx === -1) return prev
      return prev.filter((_, i) => i !== idx)
    })
  }

  const removeScoopByUid = (uid) => {
    if (isDropping) return
    setSelectedScoops((prev) => prev.filter((item) => item.uid !== uid))
  }

  const toggleTopping = (id) => {
    setSelectedToppings((prev) => {
      if (prev.includes(id)) return prev.filter((t) => t !== id)
      if (prev.length >= STAGE_CONFIG.maxToppings) return [...prev.slice(1), id]
      return [...prev, id]
    })
  }

  const toppingObjects = useMemo(
    () =>
      selectedToppings
        .map((id) => shopConfig.toppings.find((t) => t.id === id))
        .filter(Boolean),
    [selectedToppings]
  )

  const customPrice = useMemo(() => {
    if (selectedScoops.length === 0) return 0
    const scoopTotal =
      baseId === 'tub'
        ? Math.max(...selectedScoops.map((s) => s.flavour.price)) + base.priceDelta
        : selectedScoops.reduce(
            (sum, s, idx) => sum + (idx === 0 ? s.flavour.price : Math.round(s.flavour.price * 0.75)),
            0
          ) + base.priceDelta
    const toppingTotal = toppingObjects.reduce((sum, t) => sum + t.price, 0)
    return scoopTotal + toppingTotal
  }, [base.priceDelta, baseId, selectedScoops, toppingObjects])

  const handleAddCustom = () => {
    if (selectedScoops.length === 0 || isDropping) return
    const scoopNames = selectedScoops.map((s) => s.flavour.name).join(' + ')
    const toppingNames = toppingObjects.length
      ? ` · Topped with ${toppingObjects.map((t) => t.name).join(', ')}`
      : ''
    const key = `custom:${baseId}:${selectedScoops.map((s) => s.flavour.id).join(',')}:${selectedToppings
      .slice()
      .sort()
      .join(',')}`

    addItem({
      key,
      name: `Custom ${base.label}`,
      subtitle: `${scoopNames}${toppingNames}`,
      image: selectedScoops[0].flavour.image,
      unitPrice: customPrice,
    })

    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1400)
  }

  return (
    <div
      id="customizer"
      className="mt-20 overflow-hidden rounded-[2.5rem] border border-berry/20 bg-gradient-to-br from-[#FFF2DA] via-[#FFF9F2] to-[#FFE4EC] p-6 shadow-[0_28px_60px_-34px_rgba(242,85,126,0.3)] sm:p-10 lg:p-12"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT: Live Video Scoop Stack Preview Card */}
        <div className="flex flex-col items-center justify-center rounded-[2rem] border border-white bg-milk p-5 text-center shadow-[0_24px_44px_-28px_rgba(242,85,126,0.28)] sm:p-6">
          <div className="mb-3 flex w-full items-center justify-between gap-2 px-1">
            <span className="eyebrow-pill !border-berry/20 !bg-strawberry/35 !text-cocoa">
              <Sparkles size={13} className="text-berry" /> Live Scoop Preview
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-cocoa/65 tabular-nums">
              {isDropping
                ? 'Scooping...'
                : `${selectedScoops.length}/${STAGE_CONFIG.maxScoops} Scoops`}
            </span>
          </div>

          <ScoopStack
            baseId={baseId}
            scoops={selectedScoops}
            toppings={toppingObjects}
            pendingDrop={pendingDrop}
            onDropComplete={handleDropComplete}
          />

          {/* Active stacked scoop chips in exact bottom-to-top order */}
          {selectedScoops.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
              {selectedScoops.map((item, idx) => (
                <button
                  key={item.uid}
                  type="button"
                  disabled={isDropping}
                  onClick={() => removeScoopByUid(item.uid)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/15 bg-vanilla/65 px-2.5 py-1 text-[11px] font-semibold text-cocoa transition-colors hover:bg-strawberry/35 disabled:opacity-60"
                  title={`Remove scoop ${idx + 1}: ${item.flavour.name}`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-cocoa/20"
                    style={{ backgroundColor: item.flavour.swatch }}
                  />
                  <span>
                    {idx + 1}. {item.flavour.name}
                  </span>
                  <X size={11} className="text-cocoa/65" />
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xs font-medium text-cocoa/60">
              Empty {base.label.toLowerCase()} · Tap any flavour to drop a scoop
            </p>
          )}

          {toppingObjects.length > 0 && (
            <p className="mt-2 text-xs font-medium text-cocoa/65">
              Toppings: {toppingObjects.map((t) => t.name).join(' · ')}
            </p>
          )}
          <p className="mt-2 font-display text-3xl font-black text-cocoa tabular-nums">
            {shopConfig.currency}
            {customPrice}
          </p>
        </div>

        {/* RIGHT: Customization controls and pricing */}
        <div>
          <span className="eyebrow-pill mb-4">Build Your Own</span>
          <h3 className="text-3xl font-black leading-tight tracking-tight text-cocoa sm:text-4xl">
            Craft your dream scoop stack.
          </h3>
          <p className="mt-2 text-sm text-cocoa/75 sm:text-base">
            Pick a base, drop up to 3 real scoops, and finish with artisanal toppings.
          </p>

          {/* Step 1: Base */}
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cocoa/65">
              1. Choose Base
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {shopConfig.formats.map((f) => {
                const thumb = BASE_LAYOUT[f.id]?.frontImage
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={isDropping}
                    onClick={() => setBaseId(f.id)}
                    className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-4 text-xs font-semibold transition-colors disabled:opacity-65 sm:text-sm ${
                      baseId === f.id
                        ? 'bg-cocoa text-milk'
                        : 'border border-cocoa/15 bg-milk text-cocoa hover:bg-strawberry/35'
                    }`}
                  >
                    {thumb && (
                      <span className="grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-vanilla/90 p-0.5">
                        <img src={thumb} alt="" className="h-full w-full object-contain" />
                      </span>
                    )}
                    <span>
                      {f.label} {f.priceDelta > 0 ? `(+${shopConfig.currency}${f.priceDelta})` : ''}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Step 2: Scoops (Video-driven drop with overlap lock & remove support) */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cocoa/65">
                2. Pick Up to 3 Scoops ({selectedScoops.length}/3 selected)
              </p>
              <div className="flex items-center gap-2">
                {isDropping ? (
                  <span className="text-[11px] font-semibold text-cocoa/65">
                    Dropping scoop...
                  </span>
                ) : (
                  <>
                    {isFull && (
                      <span className="text-[11px] font-semibold text-cocoa/60">
                        Max 3 · Tap − to remove
                      </span>
                    )}
                    {selectedScoops.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedScoops([])}
                        className="text-[11px] font-bold uppercase tracking-[0.12em] text-cocoa/60 underline decoration-cocoa/30 underline-offset-2 hover:text-cocoa"
                      >
                        Clear
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {flavours.map((f) => {
                const count = selectedScoops.filter((s) => s.flavour.id === f.id).length
                const disabledAdd = isDropping || isFull
                return (
                  <div
                    key={f.id}
                    className={`inline-flex items-center rounded-full border transition-colors ${
                      count > 0
                        ? 'border-cocoa/35 bg-milk shadow-[0_6px_16px_-12px_rgba(73,52,47,0.3)]'
                        : 'border-cocoa/15 bg-milk hover:border-cocoa/40'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={disabledAdd}
                      onMouseEnter={() => preloadScoopVideo(f.dropVideo)}
                      onFocus={() => preloadScoopVideo(f.dropVideo)}
                      onClick={() => handleSelectFlavour(f)}
                      className="inline-flex items-center gap-2 py-1.5 pl-2 pr-2.5 text-xs font-semibold text-cocoa disabled:cursor-not-allowed disabled:opacity-55"
                      title={
                        isDropping
                          ? 'Wait for current scoop to land'
                          : isFull
                            ? 'Max 3 scoops reached'
                            : `Drop ${f.name} scoop`
                      }
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-vanilla/85 p-0.5">
                        <img
                          src={f.scoopImage}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span>{f.name}</span>
                      {count > 0 && (
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-berry text-[10px] font-bold text-white shadow-sm">
                          {count}
                        </span>
                      )}
                    </button>
                    {count > 0 && (
                      <button
                        type="button"
                        disabled={isDropping}
                        onClick={() => removeLastOfFlavour(f.id)}
                        aria-label={`Remove ${f.name} scoop`}
                        className="mr-1.5 grid h-6 w-6 place-items-center rounded-full bg-vanilla text-cocoa transition-colors hover:bg-strawberry disabled:opacity-50"
                      >
                        <Minus size={12} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Step 3: Toppings */}
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cocoa/65">
              3. Add Toppings (up to 3 · {selectedToppings.length}/3)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {shopConfig.toppings.map((t) => {
                const active = selectedToppings.includes(t.id)
                const thumb = TOPPING_ASSETS[t.id]
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTopping(t.id)}
                    className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-2 pr-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-pistachio text-cocoa ring-1 ring-[#78AF42]'
                        : 'border border-cocoa/15 bg-milk text-cocoa/85 hover:bg-vanilla/80'
                    }`}
                  >
                    {thumb && (
                      <span className="grid h-5 w-5 shrink-0 place-items-center overflow-hidden rounded-full bg-vanilla/90 p-0.5">
                        <img src={thumb} alt="" className="h-full w-full object-contain" />
                      </span>
                    )}
                    <span>
                      {t.name} (+{shopConfig.currency}
                      {t.price})
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button
              variant="soft"
              onClick={handleAddCustom}
              disabled={selectedScoops.length === 0 || isDropping}
              className="disabled:cursor-not-allowed disabled:opacity-50"
            >
              {addedFeedback ? (
                <>
                  <Check size={18} /> Added to Scoop Box
                </>
              ) : selectedScoops.length === 0 ? (
                'Pick at least 1 scoop'
              ) : (
                <>
                  <Plus size={18} /> Add Custom Creation · {shopConfig.currency}
                  {customPrice}
                </>
              )}
            </Button>
            <Button variant="outline" onClick={openDrawer}>
              <ShoppingBag size={17} /> View Scoop Box
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FlavoursSection() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const gridRef = useRef(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [nutFreeOnly, setNutFreeOnly] = useState(false)
  const { totalCount, openDrawer } = useCart()

  const filteredFlavours = useMemo(
    () =>
      flavours.filter((f) => {
        const matchesCat = activeCategory === 'all' || f.category === activeCategory
        const matchesNut = !nutFreeOnly || f.tags.includes('Nut-Free')
        return matchesCat && matchesNut
      }),
    [activeCategory, nutFreeOnly]
  )

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      createScrollReveal(headerRef.current, section, { y: 26 })
      if (gridRef.current) {
        createScrollReveal(gridRef.current.children, gridRef.current, {
          y: 36,
          stagger: 0.08,
          duration: 0.85,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [activeCategory, nutFreeOnly])

  return (
    <section id="flavours" ref={sectionRef} className="section-y bg-milk">
      <div className="container-x">
        <div
          ref={headerRef}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <span className="eyebrow-pill mb-5">Scoop Menu</span>
            <SectionHeading
              title="Pick your happy."
              text="Six small-batch favourites, churned fresh every morning for cups, waffle cones, and take-home tubs."
            />
          </div>
          <Button
            variant="outline"
            onClick={openDrawer}
            className="self-start md:self-auto"
          >
            <ShoppingBag size={18} />
            Scoop Box {totalCount > 0 ? `(${totalCount})` : ''}
          </Button>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter flavours">
            {flavourCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors sm:text-sm ${
                  activeCategory === cat.id
                    ? 'bg-cocoa text-milk'
                    : 'border border-cocoa/15 bg-vanilla/60 text-cocoa/80 hover:bg-vanilla'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={nutFreeOnly}
            onClick={() => setNutFreeOnly((v) => !v)}
            className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
              nutFreeOnly
                ? 'bg-pistachio text-cocoa'
                : 'border border-cocoa/15 bg-milk text-cocoa/75 hover:bg-vanilla/60'
            }`}
          >
            {nutFreeOnly ? '✓ Nut-Free Only' : 'Nut-Free Filter'}
          </button>
        </div>

        <ul ref={gridRef} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {filteredFlavours.map((flavour) => (
            <li key={flavour.id}>
              <FlavourCard flavour={flavour} />
            </li>
          ))}
        </ul>

        <CustomScoopBuilder />
      </div>
    </section>
  )
}
