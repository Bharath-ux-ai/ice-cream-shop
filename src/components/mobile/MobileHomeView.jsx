import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Bell,
  Check,
  Heart,
  MapPin,
  MessageCircle,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react'
import { shopConfig } from '../../data/shopConfig.js'
import {
  MOBILE_CATEGORIES,
  formatMobilePrice,
  getGreetingText,
} from './mobileCatalog.js'

export function MobileHomeView({
  products,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  favorites,
  onToggleFavorite,
  onOpenDetails,
  onQuickAdd,
  onOpenCart,
  onOpenFullSite,
  cartCount,
}) {
  const [recentAddedId, setRecentAddedId] = useState(null)
  const [showNotice, setShowNotice] = useState(false)
  const [greeting, setGreeting] = useState('Good Morning')

  useEffect(() => {
    setGreeting(getGreetingText())
  }, [])

  const activeCatObj =
    MOBILE_CATEGORIES.find((c) => c.id === activeCategory) || MOBILE_CATEGORIES[0]
  const activeFormat =
    shopConfig.formats.find((f) => f.id === activeCatObj.defaultFormat) || shopConfig.formats[0]

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      !searchQuery.trim() ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.profile.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.note.toLowerCase().includes(searchQuery.toLowerCase())
    if (!matchesSearch) return false
    if (activeCategory === 'all' || activeCategory === 'cones' || activeCategory === 'tubs') {
      return true
    }
    if (activeCategory === 'scoops') {
      return item.category === 'fruit' || item.category === 'classic'
    }
    return item.category === activeCategory
  })

  const handleBagTap = (e, product) => {
    e.stopPropagation()
    onQuickAdd(product, activeFormat)
    setRecentAddedId(product.id)
    window.setTimeout(() => {
      setRecentAddedId((curr) => (curr === product.id ? null : curr))
    }, 950)
  }

  return (
    <div className="flex flex-col pb-28">
      {/* Top Bar: Profile + Greeting + Quick Bag & Notification */}
      <header className="flex items-center justify-between px-5 pt-4">
        <button
          type="button"
          onClick={onOpenFullSite}
          className="flex items-center gap-3 text-left transition-opacity hover:opacity-85"
          title="Return to full MELT & MELLOW storefront"
        >
          <div className="grid h-11 w-11 place-items-center overflow-hidden rounded-full border-2 border-white bg-[#FAD4DF] shadow-sm">
            <img
              src="/images/brand/logo-mark.svg"
              alt="MELT & MELLOW"
              className="h-7 w-7 object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-bold text-[#2E1E1B]">Hey, Scoop Lover 👋</p>
            <p className="text-xs font-medium text-[#7F6763]">{greeting}</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open Cart"
            className="relative grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#3B2825] shadow-[0_6px_18px_-8px_rgba(73,52,47,0.2)] transition-transform active:scale-95"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] px-1 text-[10px] font-bold text-white shadow-sm">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowNotice((prev) => !prev)}
            aria-label="Creamery offers"
            className="relative grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#3B2825] shadow-[0_6px_18px_-8px_rgba(73,52,47,0.2)] transition-transform active:scale-95"
          >
            <Bell size={18} />
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#F4627E]" />
          </button>
        </div>
      </header>

      {showNotice && (
        <div className="mx-5 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-xs text-[#49342F] shadow-sm">
          <span>
            <strong className="font-semibold text-[#E85270]">Batch Offer:</strong> ₹50 off cart
            orders above ₹350 today!
          </span>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            aria-label="Dismiss offer"
            className="rounded-full p-1 text-[#7F6763] hover:bg-[#FFF0F3]"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Search Bar */}
      <div className="mt-4 px-5">
        <label className="flex items-center gap-2.5 rounded-full border border-white bg-white/85 px-4 py-2.5 shadow-[0_8px_22px_-14px_rgba(73,52,47,0.2)] focus-within:ring-2 focus-within:ring-[#F58199]/50">
          <Search size={17} className="shrink-0 text-[#8D7470]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search strawberry, fudge, mango..."
            className="w-full bg-transparent text-sm text-[#2E1E1B] placeholder:text-[#9C8581] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="rounded-full p-0.5 text-[#8D7470] hover:text-[#2E1E1B]"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>

      {/* Categories Strip */}
      <div className="mt-5 px-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-[15px] font-bold text-[#2E1E1B]">Categories</h2>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all')
              onSearchChange('')
            }}
            className="text-xs font-medium text-[#7F6763] transition-colors hover:text-[#2E1E1B]"
          >
            View all
          </button>
        </div>

        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {MOBILE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="flex shrink-0 flex-col items-center gap-1.5"
              >
                <div
                  className={`grid h-14 w-14 place-items-center overflow-hidden rounded-full border-2 transition-all ${
                    active
                      ? 'border-[#F4627E] bg-white shadow-[0_6px_16px_-6px_rgba(244,98,126,0.5)] scale-[1.04]'
                      : 'border-white bg-white/85 shadow-sm'
                  }`}
                >
                  <img
                    src={cat.thumbnail}
                    alt={cat.label}
                    className={`h-full w-full ${cat.contain ? 'object-contain p-1.5' : 'object-cover'}`}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-[#2E1E1B]' : 'text-[#846E6A]'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Editorial Pastel Product Feed */}
      <div className="mt-4 space-y-4 px-5">
        {filteredProducts.length === 0 ? (
          <div className="rounded-[26px] border border-white bg-white/80 p-8 text-center shadow-sm">
            <p className="font-display text-xl font-bold text-[#2E1E1B]">No scoops matched</p>
            <p className="mt-1.5 text-xs text-[#7F6763]">
              Try clearing your filter or search for Chocolate or Pistachio.
            </p>
          </div>
        ) : (
          filteredProducts.map((product) => {
            const isFav = favorites.includes(product.id)
            const isJustAdded = recentAddedId === product.id
            const displayPrice = product.price + activeFormat.priceDelta
            return (
              <article
                key={product.id}
                onClick={() => onOpenDetails(product, activeFormat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onOpenDetails(product, activeFormat.id)
                  }
                }}
                className="group relative cursor-pointer overflow-hidden rounded-[26px] border border-white/80 p-3.5 shadow-[0_14px_30px_-18px_rgba(205,112,134,0.45)] transition-transform duration-200 active:scale-[0.99]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, #FFF7FA 0%, #FFE4EC 52%, #FAD0DC 100%)',
                }}
              >
                {/* Top floating Bag & Heart pills */}
                <div className="relative z-10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={(e) => handleBagTap(e, product)}
                    aria-label={`Quick add ${product.name} to cart`}
                    className={`grid h-9 w-9 place-items-center rounded-full border border-white transition-all active:scale-90 ${
                      isJustAdded
                        ? 'bg-[#C9D9B5] text-[#2E1E1B]'
                        : 'bg-white/80 text-[#3B2825] backdrop-blur-sm hover:bg-white'
                    }`}
                  >
                    {isJustAdded ? <Check size={16} /> : <ShoppingBag size={16} />}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(product.id)
                    }}
                    aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name}`}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white bg-white/80 text-[#3B2825] backdrop-blur-sm transition-transform hover:scale-105 active:scale-90"
                  >
                    <Heart
                      size={16}
                      className={isFav ? 'fill-[#F4627E] text-[#F4627E]' : 'text-[#3B2825]'}
                    />
                  </button>
                </div>

                {/* Centered Product Spotlight */}
                <div className="-mt-3 flex h-44 items-center justify-center px-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-40 w-40 rounded-full object-cover shadow-[0_14px_26px_-14px_rgba(73,52,47,0.3)] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Bottom Frosted Info Glass Bar */}
                <div className="relative z-10 mt-1 flex items-center justify-between gap-2 rounded-[20px] border border-white/80 bg-white/65 px-3.5 py-2.5 backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="text-[15px] font-black tracking-tight text-[#2E1E1B] tabular-nums">
                      {formatMobilePrice(displayPrice)}
                    </p>
                    <p className="truncate text-xs font-medium text-[#5D4642]">
                      {product.name}
                      {activeFormat.id !== 'cup' ? ` · ${activeFormat.label}` : ''}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] text-white shadow-[0_8px_18px_-5px_rgba(244,98,126,0.7)] transition-transform group-hover:scale-105"
                  >
                    <ArrowUpRight size={17} />
                  </span>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}

export function MobileFavoritesView({
  products,
  favorites,
  onToggleFavorite,
  onOpenDetails,
  onBrowseHome,
}) {
  const saved = products.filter((p) => favorites.includes(p.id))

  return (
    <div className="flex flex-col px-5 pb-28 pt-5">
      <h1 className="font-sans text-xl font-bold text-[#2E1E1B]">Saved Scoops</h1>
      <p className="mt-0.5 text-xs text-[#7F6763]">Tap any favourited treat to customize or order.</p>

      {saved.length === 0 ? (
        <div className="mt-10 rounded-[26px] border border-white bg-white/85 p-8 text-center shadow-sm">
          <Heart size={30} className="mx-auto text-[#F4627E]" />
          <p className="mt-3 font-display text-xl font-bold text-[#2E1E1B]">No saved scoops yet</p>
          <p className="mt-1 text-xs text-[#7F6763]">
            Tap the heart icon on any card to keep your go-to flavours handy.
          </p>
          <button
            type="button"
            onClick={onBrowseHome}
            className="mt-5 rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] px-6 py-2.5 text-xs font-bold text-white shadow-[0_10px_22px_-8px_rgba(244,98,126,0.65)]"
          >
            Explore Flavours
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {saved.map((item) => (
            <div
              key={item.id}
              onClick={() => onOpenDetails(item, 'cup')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onOpenDetails(item, 'cup')
                }
              }}
              className="flex cursor-pointer items-center gap-3.5 rounded-[22px] border border-white bg-white/85 p-3 shadow-sm transition-transform active:scale-[0.99]"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-sans text-sm font-bold text-[#2E1E1B]">{item.name}</p>
                <p className="truncate text-[11px] text-[#7F6763]">{item.profile}</p>
                <p className="mt-1 text-xs font-black text-[#E85270]">
                  {formatMobilePrice(item.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleFavorite(item.id)
                }}
                aria-label={`Remove ${item.name} from favorites`}
                className="grid h-9 w-9 place-items-center rounded-full bg-[#FFEAF0] text-[#F4627E]"
              >
                <Heart size={16} className="fill-[#F4627E]" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function MobileProfileView({ onOpenCustomizer, onOpenFullSite }) {
  return (
    <div className="flex flex-col px-5 pb-28 pt-5">
      <h1 className="font-sans text-xl font-bold text-[#2E1E1B]">Creamery Lounge</h1>
      <p className="mt-0.5 text-xs text-[#7F6763]">{shopConfig.tagline}</p>

      <div className="mt-5 rounded-[26px] border border-white bg-white/85 p-5 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-[#FCE0E8]">
            <img src="/images/brand/logo-mark.svg" alt="" className="h-8 w-8" />
          </div>
          <div>
            <p className="font-display text-lg font-black text-[#2E1E1B]">{shopConfig.brandName}</p>
            <p className="text-xs font-medium text-[#7F6763]">Open Daily · 11 AM – 11:30 PM</p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5 border-t border-[#49342F]/10 pt-4 text-xs text-[#5D4642]">
          <p className="flex items-center gap-2">
            <MapPin size={15} className="shrink-0 text-[#F4627E]" />
            {shopConfig.addressLine1}
          </p>
          <p className="flex items-center gap-2">
            <MessageCircle size={15} className="shrink-0 text-[#F4627E]" />
            WhatsApp Orders: {shopConfig.phone}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <button
          type="button"
          onClick={onOpenCustomizer}
          className="flex w-full items-center justify-between rounded-[22px] border border-white bg-gradient-to-r from-[#FFF4F6] to-[#FFE2E9] px-5 py-4 text-left shadow-sm transition-transform active:scale-[0.99]"
        >
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold text-[#2E1E1B]">
              <Sparkles size={16} className="text-[#F4627E]" /> 3D Custom Scoop Builder
            </p>
            <p className="mt-0.5 text-xs text-[#7F6763]">
              Drop real video scoops into cup, cone, or tub
            </p>
          </div>
          <ArrowUpRight size={18} className="text-[#F4627E]" />
        </button>

        <button
          type="button"
          onClick={onOpenFullSite}
          className="flex w-full items-center justify-between rounded-[22px] border border-white bg-white/85 px-5 py-4 text-left shadow-sm transition-transform active:scale-[0.99]"
        >
          <div>
            <p className="text-sm font-bold text-[#2E1E1B]">Switch to Full Editorial Site</p>
            <p className="mt-0.5 text-xs text-[#7F6763]">
              View the cinematic hero scroll & catering showcase
            </p>
          </div>
          <ArrowUpRight size={18} className="text-[#7F6763]" />
        </button>
      </div>
    </div>
  )
}
