import { ArrowRight, Check, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'

export default function FloatingCartBar() {
  const { totalCount, subtotal, isOpen, openDrawer, lastAdded } = useCart()

  if (isOpen || totalCount === 0) return null

  const remainingForFree = Math.max(0, shopConfig.delivery.freeAbove - subtotal)

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-40 flex justify-center sm:bottom-6 sm:left-auto sm:right-6 sm:justify-end">
      <button
        type="button"
        onClick={openDrawer}
        className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-4 rounded-full border border-milk/20 bg-cocoa px-4 py-3 text-left text-milk shadow-[0_20px_44px_-14px_rgba(59,35,30,0.65)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99] sm:w-auto sm:min-w-[300px]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-berry text-white">
            {lastAdded ? <Check size={18} /> : <ShoppingBag size={18} />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold uppercase tracking-[0.14em] text-vanilla/90">
              {lastAdded ? `Added ${lastAdded.name}` : `${totalCount} item${totalCount > 1 ? 's' : ''} in Scoop Box`}
            </p>
            <p className="text-sm font-black tabular-nums">
              {shopConfig.currency}
              {subtotal}{' '}
              <span className="text-xs font-normal text-vanilla/75">
                {remainingForFree === 0
                  ? '· Free delivery unlocked!'
                  : `· Add ${shopConfig.currency}${remainingForFree} for free delivery`}
              </span>
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-milk px-3.5 py-2 text-xs font-bold text-cocoa">
          Checkout <ArrowRight size={14} />
        </span>
      </button>
    </div>
  )
}
