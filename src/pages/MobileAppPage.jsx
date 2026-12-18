import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Home, ShoppingBag, Smartphone, Sparkles, User } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'
import { mobileProducts } from '../components/mobile/mobileCatalog.js'
import {
  MobileFavoritesView,
  MobileHomeView,
  MobileProfileView,
} from '../components/mobile/MobileHomeView.jsx'
import MobileDetailsView from '../components/mobile/MobileDetailsView.jsx'
import MobileCartView from '../components/mobile/MobileCartView.jsx'

const FAV_STORAGE_KEY = 'melt-and-mellow-mobile-favs'

export default function MobileAppPage({ onNavigate }) {
  const { addItem, totalCount } = useCart()
  const [screen, setScreen] = useState('home') // 'home' | 'details' | 'cart' | 'favorites' | 'profile'
  const [prevTab, setPrevTab] = useState('home')
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(mobileProducts[0])
  const [selectedFormatId, setSelectedFormatId] = useState('cup')
  const [favorites, setFavorites] = useState(() => {
    if (typeof window === 'undefined') return ['strawberry-dream']
    try {
      const saved = window.sessionStorage.getItem(FAV_STORAGE_KEY)
      return saved ? JSON.parse(saved) : ['strawberry-dream']
    } catch {
      return ['strawberry-dream']
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.sessionStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // Ignore storage errors cleanly
    }
  }, [favorites])

  const toggleFavorite = (productId) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const handleOpenDetails = (product, formatId = 'cup') => {
    setPrevTab(screen === 'favorites' ? 'favorites' : 'home')
    setSelectedProduct(product)
    setSelectedFormatId(formatId)
    setScreen('details')
  }

  const handleOpenCart = () => {
    if (screen !== 'cart') {
      setPrevTab(screen === 'details' ? 'details' : screen)
    }
    setScreen('cart')
  }

  const handleAddProductToCart = (product, formatObj, qty = 1) => {
    const unitPrice = product.price + (formatObj?.priceDelta || 0)
    const fmtId = formatObj?.id || 'cup'
    const fmtLabel = formatObj?.label || 'Artisanal Cup'
    addItem({
      key: `${product.id}:${fmtId}`,
      name: product.name,
      subtitle: fmtLabel,
      image: product.image,
      unitPrice,
      qty,
    })
  }

  const handleBuyNow = (product, formatObj, qty = 1) => {
    handleAddProductToCart(product, formatObj, qty)
    setPrevTab('details')
    setScreen('cart')
  }

  const showFloatingDock = screen === 'home' || screen === 'favorites' || screen === 'profile'

  return (
    <div
      className="min-h-[100dvh] w-full md:flex md:flex-col md:items-center md:justify-center md:px-6 md:py-8"
      style={{
        background:
          'linear-gradient(155deg, #FCEEF2 0%, #FFE4EC 48%, #FFF7F5 100%)',
      }}
    >
      {/* Desktop helper bar so desktop visitors can switch seamlessly back to storefront */}
      <div className="mb-4 hidden w-full max-w-[404px] items-center justify-between gap-2 md:flex">
        <button
          type="button"
          onClick={() => onNavigate?.('/')}
          className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-2 text-xs font-bold text-[#2E1E1B] shadow-sm transition-colors hover:bg-white"
        >
          <ArrowLeft size={14} /> Full Storefront
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-[#6B5450]">
          <Smartphone size={13} className="text-[#F4627E]" /> Mobile App Mode
        </span>

        <button
          type="button"
          onClick={() => onNavigate?.('/#customizer')}
          className="inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] px-3.5 py-2 text-xs font-bold text-white shadow-[0_8px_18px_-6px_rgba(244,98,126,0.7)]"
        >
          <Sparkles size={13} /> 3D Builder
        </button>
      </div>

      {/* App Shell: Edge-to-edge on mobile, sleek phone container on desktop */}
      <div
        className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden md:h-[780px] md:min-h-0 md:max-w-[400px] md:rounded-[44px] md:border-[6px] md:border-white md:shadow-[0_32px_70px_-24px_rgba(145,78,94,0.38)]"
        style={{
          background:
            'linear-gradient(180deg, #FFEBF0 0%, #FFF4F7 52%, #FFFAFC 100%)',
        }}
      >
        {/* Subtle Phone Status Bar on Desktop Showcase */}
        <div className="hidden items-center justify-between px-7 pt-3 text-[11px] font-bold text-[#2E1E1B]/80 md:flex">
          <span>9:41</span>
          <span className="h-4 w-20 rounded-full bg-[#2E1E1B]/90" aria-hidden="true" />
          <span>100%</span>
        </div>

        {/* Scrollable Inner Screen Canvas */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar"
        >
          {screen === 'home' && (
            <MobileHomeView
              products={mobileProducts}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={handleOpenDetails}
              onQuickAdd={(product, formatObj) => handleAddProductToCart(product, formatObj, 1)}
              onOpenCart={handleOpenCart}
              onOpenFullSite={() => onNavigate?.('/')}
              cartCount={totalCount}
            />
          )}

          {screen === 'details' && (
            <MobileDetailsView
              product={selectedProduct}
              initialFormatId={selectedFormatId}
              isFavorite={favorites.includes(selectedProduct?.id)}
              onToggleFavorite={toggleFavorite}
              onBack={() => setScreen(prevTab === 'favorites' ? 'favorites' : 'home')}
              onAddToCart={handleAddProductToCart}
              onBuyNow={handleBuyNow}
              onOpenCustomizer={() => onNavigate?.('/#customizer')}
            />
          )}

          {screen === 'cart' && (
            <MobileCartView
              onBack={() => setScreen(prevTab === 'details' ? 'details' : 'home')}
              onBrowseHome={() => setScreen('home')}
            />
          )}

          {screen === 'favorites' && (
            <MobileFavoritesView
              products={mobileProducts}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={handleOpenDetails}
              onBrowseHome={() => setScreen('home')}
            />
          )}

          {screen === 'profile' && (
            <MobileProfileView
              onOpenCustomizer={() => onNavigate?.('/#customizer')}
              onOpenFullSite={() => onNavigate?.('/')}
            />
          )}
        </div>

        {/* Floating Frosted Bottom Dock matching Screenshot 1 */}
        {showFloatingDock && (
          <nav
            aria-label="Mobile app tabs"
            className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-5 md:absolute"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/90 bg-white/85 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(244,98,126,0.38)] backdrop-blur-xl">
              {[
                { id: 'home', label: 'Home', Icon: Home },
                { id: 'cart', label: 'Cart', Icon: ShoppingBag, badge: totalCount },
                { id: 'favorites', label: 'Wishlist', Icon: Heart, badge: favorites.length },
                { id: 'profile', label: shopConfig.brandName, Icon: User },
              ].map(({ id, label, Icon, badge }) => {
                const active = screen === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === 'cart') {
                        handleOpenCart()
                      } else {
                        setScreen(id)
                      }
                    }}
                    aria-label={label}
                    aria-current={active ? 'page' : undefined}
                    className={`relative grid h-11 w-11 place-items-center rounded-full transition-all active:scale-90 ${
                      active
                        ? 'bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] text-white shadow-[0_8px_18px_-4px_rgba(244,98,126,0.75)]'
                        : 'bg-[#FFF5F7] text-[#3B2825] hover:bg-[#FFE6ED]'
                    }`}
                  >
                    <Icon size={19} />
                    {badge > 0 && !active && (
                      <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-[#F4627E] px-1 text-[9px] font-bold text-white">
                        {badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  )
}
