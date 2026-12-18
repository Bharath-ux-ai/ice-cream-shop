import { useState } from 'react'
import { ArrowLeft, Check, Heart, Minus, MoreVertical, Plus, Sparkles, Star } from 'lucide-react'
import { shopConfig } from '../../data/shopConfig.js'
import { BASE_LAYOUT } from '../../data/scoopBuilderConfig.js'
import { formatMobilePrice } from './mobileCatalog.js'

const SLIDE_FORMATS = [null, 'cup', 'cone', 'tub']

export default function MobileDetailsView({
  product,
  initialFormatId = 'cup',
  isFavorite,
  onToggleFavorite,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenCustomizer,
}) {
  const [formatId, setFormatId] = useState(initialFormatId)
  const [qty, setQty] = useState(1)
  const [activeSlide, setActiveSlide] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [addedToast, setAddedToast] = useState(false)

  if (!product) return null

  const formatObj = shopConfig.formats.find((f) => f.id === formatId) || shopConfig.formats[0]
  const unitPrice = product.price + formatObj.priceDelta
  const totalPrice = unitPrice * qty

  const handleSelectFormat = (nextFormatId) => {
    setFormatId(nextFormatId)
    const matchingSlide = SLIDE_FORMATS.indexOf(nextFormatId)
    if (matchingSlide > 0 && activeSlide !== 0) {
      setActiveSlide(matchingSlide)
    }
  }

  const handleAddClick = () => {
    onAddToCart(product, formatObj, qty)
    setAddedToast(true)
    window.setTimeout(() => setAddedToast(false), 1200)
  }

  const activeContainerId = SLIDE_FORMATS[activeSlide]
  const containerCfg = activeContainerId ? BASE_LAYOUT[activeContainerId] : null

  return (
    <div className="flex min-h-full flex-col bg-[#FFF6F8]">
      {/* Hero Spotlight Area with Pastel Radial Backdrop */}
      <div
        className="relative flex flex-col px-5 pb-5 pt-4"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, #FFF6F9 0%, #FFE4EC 62%, #F9CEDB 100%)',
        }}
      >
        {/* Header Bar */}
        <header className="relative z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#2E1E1B] shadow-sm transition-transform active:scale-95"
          >
            <ArrowLeft size={18} />
          </button>

          <h1 className="font-sans text-base font-bold text-[#2E1E1B]">Details</h1>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#2E1E1B] shadow-sm transition-transform active:scale-95"
            >
              <MoreVertical size={18} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-30 w-48 overflow-hidden rounded-2xl border border-white bg-white/95 py-1.5 shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onToggleFavorite(product.id)
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-[#2E1E1B] hover:bg-[#FFF0F3]"
                >
                  <Heart
                    size={14}
                    className={isFavorite ? 'fill-[#F4627E] text-[#F4627E]' : 'text-[#5D4642]'}
                  />
                  {isFavorite ? 'Saved in Wishlist' : 'Save to Wishlist'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenCustomizer()
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-[#2E1E1B] hover:bg-[#FFF0F3]"
                >
                  <Sparkles size={14} className="text-[#F4627E]" />
                  Open 3D Scoop Builder
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Centered Hero Product Visual */}
        <div className="relative mx-auto my-2 flex h-56 w-56 items-center justify-center">
          {activeSlide === 0 || !containerCfg ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-52 w-52 rounded-full object-cover shadow-[0_20px_36px_-18px_rgba(73,52,47,0.38)] transition-all duration-300"
            />
          ) : (
            <div className="relative h-52 w-48">
              <div
                style={{
                  width: `${containerCfg.containerWidthPct + 6}%`,
                  bottom: `${containerCfg.containerBottomPct}%`,
                }}
                className={`pointer-events-none absolute left-1/2 z-[10] -translate-x-1/2 ${containerCfg.aspectClass}`}
              >
                <img
                  src={containerCfg.backImage}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>

              <img
                src={product.scoopImage}
                alt={`${product.name} in ${formatObj.label}`}
                style={{
                  width: '54%',
                  bottom: `${containerCfg.seatPct}%`,
                }}
                className="pointer-events-none absolute left-1/2 z-[20] aspect-[380/360] -translate-x-1/2 object-contain drop-shadow-[0_10px_16px_rgba(73,52,47,0.22)]"
              />

              <div
                style={{
                  width: `${containerCfg.containerWidthPct + 6}%`,
                  bottom: `${containerCfg.containerBottomPct}%`,
                }}
                className={`pointer-events-none absolute left-1/2 z-[30] -translate-x-1/2 ${containerCfg.aspectClass}`}
              >
                <img
                  src={containerCfg.frontImage}
                  alt=""
                  className="h-full w-full object-contain drop-shadow-[0_14px_20px_rgba(73,52,47,0.24)]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Interactive Slide Dots matching Screenshot 2 */}
        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Product gallery views">
          {SLIDE_FORMATS.map((fmtId, idx) => {
            const active = activeSlide === idx
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={fmtId ? `Preview in ${fmtId}` : 'Studio scoop photo'}
                onClick={() => {
                  setActiveSlide(idx)
                  if (fmtId) setFormatId(fmtId)
                }}
                className={`h-1.5 rounded-full transition-all ${
                  active ? 'w-5 bg-[#F4627E]' : 'w-1.5 bg-[#E6BDC8]'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* Product Info Sheet */}
      <div className="flex flex-1 flex-col rounded-t-[28px] bg-white px-5 pb-6 pt-5 shadow-[0_-12px_30px_-20px_rgba(73,52,47,0.18)]">
        {/* Title & Rating */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-sans text-xl font-bold tracking-tight text-[#2E1E1B]">
              {product.name}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#7F6763]">{product.profile}</p>
          </div>

          <div className="inline-flex items-center gap-1 pt-0.5 text-sm font-bold text-[#2E1E1B]">
            <Star size={15} className="fill-[#F4627E] text-[#F4627E]" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Price & Stepper Row matching Screenshot 2 */}
        <div className="mt-5 flex items-end justify-between border-b border-[#49342F]/10 pb-4">
          <div>
            <p className="text-[11px] font-medium text-[#7F6763]">Total Price</p>
            <p className="mt-0.5 font-sans text-2xl font-black tracking-tight text-[#2E1E1B] tabular-nums">
              {formatMobilePrice(totalPrice)}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[11px] font-medium text-[#7F6763]">Quantity</span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setQty((n) => Math.max(1, n - 1))}
                aria-label="Decrease quantity"
                className="grid h-7 w-7 place-items-center rounded-full border border-[#E5DADC] bg-[#FBF7F8] text-[#2E1E1B] transition-colors hover:bg-[#FFF0F3]"
              >
                <Minus size={13} />
              </button>
              <span className="w-5 text-center text-sm font-bold text-[#2E1E1B] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((n) => Math.min(12, n + 1))}
                aria-label="Increase quantity"
                className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] text-white shadow-[0_6px_14px_-4px_rgba(244,98,126,0.7)] transition-transform active:scale-90"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Serving Style / Size Pills */}
        <div className="mt-4">
          <p className="text-xs font-bold text-[#2E1E1B]">Serving Format</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {shopConfig.formats.map((f) => {
              const active = f.id === formatId
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleSelectFormat(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#FCE3EA] text-[#C93B5B] ring-1 ring-[#F4627E]'
                      : 'border border-[#EDE2E5] bg-[#FCF9FA] text-[#6B5450] hover:bg-[#FFF0F3]'
                  }`}
                >
                  {f.id === 'cup' ? 'Artisanal Cup' : f.id === 'cone' ? 'Waffle Cone' : '500ml Tub'}
                  {f.priceDelta > 0 ? ` +${shopConfig.currency}${f.priceDelta}` : ''}
                </button>
              )
            })}
          </div>
        </div>

        {/* Description Block */}
        <div className="mt-4 flex-1">
          <p className="text-xs font-bold text-[#2E1E1B]">Description</p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7B6460]">
            {product.longDescription}{' '}
            <span className="font-semibold text-[#5D4642]">({product.allergens})</span>
          </p>
        </div>

        {/* Sticky Dual Action Pills matching Screenshot 2 */}
        <div className="mt-6 grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={handleAddClick}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F2F0F1] py-3.5 text-xs font-bold text-[#2E1E1B] transition-colors hover:bg-[#EAE5E7] active:scale-[0.98]"
          >
            {addedToast ? (
              <>
                <Check size={15} className="text-[#4F7D38]" /> Added!
              </>
            ) : (
              'Add to Cart'
            )}
          </button>

          <button
            type="button"
            onClick={() => onBuyNow(product, formatObj, qty)}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] py-3.5 text-xs font-bold text-white shadow-[0_12px_24px_-8px_rgba(244,98,126,0.75)] transition-transform active:scale-[0.98]"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  )
}
