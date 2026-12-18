import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MessageCircle,
  Minus,
  MoreVertical,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import { useCart } from '../../context/CartContext.jsx'
import { shopConfig } from '../../data/shopConfig.js'
import {
  SWEET_DISCOUNT_AMOUNT,
  SWEET_DISCOUNT_THRESHOLD,
  formatMobilePrice,
} from './mobileCatalog.js'

export default function MobileCartView({ onBack, onBrowseHome }) {
  const { items, updateQty, removeItem, clearCart } = useCart()
  const [selectedKeys, setSelectedKeys] = useState(() => items.map((i) => i.key))
  const [menuOpen, setMenuOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [fulfillment, setFulfillment] = useState('pickup')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  // Automatically select newly added items while pruning deleted ones
  useEffect(() => {
    setSelectedKeys((prev) => {
      const validPrev = prev.filter((k) => items.some((i) => i.key === k))
      const existingSet = new Set(validPrev)
      const addedKeys = items.filter((i) => !existingSet.has(i.key)).map((i) => i.key)
      return [...validPrev, ...addedKeys]
    })
  }, [items])

  const allSelected = items.length > 0 && selectedKeys.length === items.length

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedKeys([])
    } else {
      setSelectedKeys(items.map((i) => i.key))
    }
  }

  const toggleItemSelect = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const selectedItems = useMemo(
    () => items.filter((i) => selectedKeys.includes(i.key)),
    [items, selectedKeys]
  )

  const selectedProductCount = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.qty, 0),
    [selectedItems]
  )

  const selectedSubtotal = useMemo(
    () => selectedItems.reduce((sum, i) => sum + i.unitPrice * i.qty, 0),
    [selectedItems]
  )

  const discount =
    selectedSubtotal >= SWEET_DISCOUNT_THRESHOLD ? SWEET_DISCOUNT_AMOUNT : 0
  const finalTotal = Math.max(0, selectedSubtotal - discount)

  const handleConfirmOrder = (e) => {
    e.preventDefault()
    if (selectedItems.length === 0) return
    const orderId = `MM-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id: orderId,
      total: finalTotal,
      count: selectedProductCount,
      fulfillment,
      name: customerName || 'Scoop Lover',
    })
    selectedItems.forEach((item) => removeItem(item.key))
    setCheckoutOpen(false)
  }

  const handleWhatsAppCheckout = () => {
    if (selectedItems.length === 0) return
    const lines = selectedItems.map(
      (i) => `• ${i.qty}x ${i.name} (${i.subtitle}) — ${formatMobilePrice(i.unitPrice * i.qty)}`
    )
    const summary = [
      `New ${shopConfig.brandName} Mobile Order (${fulfillment === 'pickup' ? 'Store Pickup' : 'Delivery'})`,
      customerName ? `Name: ${customerName}` : '',
      phone ? `Phone: ${phone}` : '',
      '',
      ...lines,
      discount > 0 ? `Sweet Offer Discount: -${formatMobilePrice(discount)}` : '',
      `Total Payment: ${formatMobilePrice(finalTotal)}`,
    ]
      .filter(Boolean)
      .join('\n')
    window.open(
      `https://wa.me/${shopConfig.whatsappNumber}?text=${encodeURIComponent(summary)}`,
      '_blank',
      'noopener'
    )
  }

  if (confirmedOrder) {
    return (
      <div className="flex min-h-full flex-col justify-between px-5 pb-28 pt-5">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null)
              onBrowseHome()
            }}
            aria-label="Back to home"
            className="grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#2E1E1B] shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-sans text-base font-bold text-[#2E1E1B]">Order Confirmed</h1>
          <span className="w-10" />
        </header>

        <div className="my-auto rounded-[28px] border border-white bg-white/90 p-7 text-center shadow-sm">
          <CheckCircle2 size={46} className="mx-auto text-[#F4627E]" />
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#7F6763]">
            Order #{confirmedOrder.id}
          </p>
          <h2 className="mt-1 font-display text-2xl font-black text-[#2E1E1B]">
            We’re scooping it fresh!
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#7B6460]">
            Thanks, {confirmedOrder.name}. Your {confirmedOrder.count} item(s) totaling{' '}
            <strong className="text-[#2E1E1B]">{formatMobilePrice(confirmedOrder.total)}</strong>{' '}
            are set for {confirmedOrder.fulfillment === 'pickup' ? 'store pickup' : 'delivery'}.
          </p>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null)
              onBrowseHome()
            }}
            className="mt-6 w-full rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] py-3.5 text-xs font-bold text-white shadow-[0_12px_24px_-8px_rgba(244,98,126,0.75)]"
          >
            Back to Scoops
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-full flex-col justify-between">
      <div className="px-5 pb-4 pt-4">
        {/* Top Bar matching Screenshot 3 */}
        <header className="relative flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#2E1E1B] shadow-sm transition-transform active:scale-95"
          >
            <ArrowLeft size={18} />
          </button>

          <h1 className="font-sans text-base font-bold text-[#2E1E1B]">Cart</h1>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Cart menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-white bg-white/85 text-[#2E1E1B] shadow-sm transition-transform active:scale-95"
            >
              <MoreVertical size={18} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-12 z-30 w-40 overflow-hidden rounded-2xl border border-white bg-white/95 py-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onBrowseHome()
                  }}
                  className="block w-full px-4 py-2 text-left text-xs font-semibold text-[#2E1E1B] hover:bg-[#FFF0F3]"
                >
                  Add more flavours
                </button>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      clearCart()
                    }}
                    className="block w-full px-4 py-2 text-left text-xs font-semibold text-[#D64161] hover:bg-[#FFF0F3]"
                  >
                    Clear Scoop Box
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Subheader: Products(count) + Select all toggle */}
        <div className="mt-5 flex items-center justify-between">
          <p className="font-sans text-sm font-bold text-[#2E1E1B]">
            Products <span className="text-[#7F6763]">({selectedItems.length})</span>
          </p>

          {items.length > 0 && (
            <button
              type="button"
              onClick={toggleSelectAll}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#2E1E1B]"
            >
              <span
                className={`grid h-4 w-4 place-items-center rounded text-[10px] ${
                  allSelected
                    ? 'bg-[#2E1E1B] text-white'
                    : selectedKeys.length > 0
                      ? 'bg-[#2E1E1B] text-white'
                      : 'border border-[#BBA5A8] bg-white'
                }`}
              >
                {allSelected ? <Check size={11} /> : selectedKeys.length > 0 ? '−' : null}
              </span>
              Select all
            </button>
          )}
        </div>

        {/* Cart Items List */}
        {items.length === 0 ? (
          <div className="mt-8 rounded-[26px] border border-white bg-white/85 p-8 text-center shadow-sm">
            <ShoppingBag size={30} className="mx-auto text-[#F4627E]" />
            <p className="mt-3 font-display text-xl font-bold text-[#2E1E1B]">
              Your Cart is empty
            </p>
            <p className="mt-1 text-xs text-[#7F6763]">
              Pick fresh small-batch scoops or 500ml tubs to get started.
            </p>
            <button
              type="button"
              onClick={onBrowseHome}
              className="mt-5 rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] px-6 py-2.5 text-xs font-bold text-white shadow-[0_10px_22px_-8px_rgba(244,98,126,0.65)]"
            >
              Browse Flavours
            </button>
          </div>
        ) : (
          <ul className="mt-3.5 max-h-[340px] space-y-3 overflow-y-auto pr-0.5">
            {items.map((item) => {
              const checked = selectedKeys.includes(item.key)
              return (
                <li
                  key={item.key}
                  className={`flex items-center gap-3 rounded-[22px] border p-3 transition-all ${
                    checked
                      ? 'border-white bg-white/90 shadow-[0_10px_24px_-16px_rgba(73,52,47,0.2)]'
                      : 'border-white/50 bg-white/55 opacity-70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItemSelect(item.key)}
                    aria-label={checked ? `Unselect ${item.name}` : `Select ${item.name}`}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#FFF0F4]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute left-1 top-1 grid h-4 w-4 place-items-center rounded text-[10px] ${
                        checked
                          ? 'bg-[#F4627E] text-white'
                          : 'border border-white bg-white/80 text-transparent'
                      }`}
                    >
                      <Check size={10} />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm font-bold text-[#2E1E1B]">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] font-medium text-[#846E6A]">
                          {item.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFEAF0] text-[#F4627E] transition-colors hover:bg-[#FAD6E0]"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#846E6A] tabular-nums">
                        Total:{' '}
                        <strong className="font-bold text-[#2E1E1B]">
                          {formatMobilePrice(item.unitPrice * item.qty)}
                        </strong>
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="grid h-6 w-6 place-items-center rounded-full border border-[#EAE0E2] bg-[#FAF6F7] text-[#2E1E1B]"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-4 text-center text-xs font-bold text-[#2E1E1B] tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] text-white shadow-[0_4px_10px_-3px_rgba(244,98,126,0.7)]"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Rounded Bottom Summary Sheet matching Screenshot 3 */}
      {items.length > 0 && (
        <div className="mt-2 rounded-t-[28px] bg-white px-5 pb-6 pt-5 shadow-[0_-14px_34px_-16px_rgba(73,52,47,0.14)]">
          {checkoutOpen ? (
            <form onSubmit={handleConfirmOrder} className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#7F6763]">
                  Quick Checkout ({selectedProductCount} items)
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="text-xs font-semibold text-[#F4627E]"
                >
                  Edit Bag
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'pickup', label: 'Store Pickup' },
                  { id: 'delivery', label: 'Insulated Delivery' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFulfillment(opt.id)}
                    className={`rounded-full py-2 text-xs font-bold transition-colors ${
                      fulfillment === opt.id
                        ? 'bg-[#2E1E1B] text-white'
                        : 'bg-[#F8F2F4] text-[#6B5450]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#EDE2E5] bg-[#FCF9FA] px-3.5 py-2 text-xs text-[#2E1E1B] focus:outline-none focus:ring-2 focus:ring-[#F58199]/50"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp number"
                className="w-full rounded-xl border border-[#EDE2E5] bg-[#FCF9FA] px-3.5 py-2 text-xs text-[#2E1E1B] focus:outline-none focus:ring-2 focus:ring-[#F58199]/50"
              />

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EAE0E2] bg-[#FAF6F7] py-3 text-xs font-bold text-[#2E1E1B]"
                >
                  <MessageCircle size={14} /> WhatsApp
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] py-3 text-xs font-bold text-white shadow-[0_10px_22px_-8px_rgba(244,98,126,0.7)]"
                >
                  Place · {formatMobilePrice(finalTotal)}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-[#7B6460]">
                  <span>Total Product Price</span>
                  <span className="font-bold text-[#2E1E1B] tabular-nums">
                    {formatMobilePrice(selectedSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#7B6460]">
                  <span>
                    Discount{' '}
                    {discount > 0 ? (
                      <em className="not-italic text-[10px] text-[#E85270]">(Batch ₹50 off)</em>
                    ) : (
                      selectedSubtotal > 0 && (
                        <em className="not-italic text-[10px] text-[#9C8581]">
                          (Add {formatMobilePrice(SWEET_DISCOUNT_THRESHOLD - selectedSubtotal)} more)
                        </em>
                      )
                    )}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      discount > 0 ? 'text-[#F4627E]' : 'text-[#846E6A]'
                    }`}
                  >
                    {discount > 0 ? `-${formatMobilePrice(discount)}` : formatMobilePrice(0)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#49342F]/10 pt-2.5 text-sm font-bold text-[#2E1E1B]">
                  <span>Total Payment</span>
                  <span className="text-base font-black tabular-nums">
                    {formatMobilePrice(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={() => setCheckoutOpen(true)}
                className="mt-4 w-full rounded-full bg-gradient-to-b from-[#FB8DA3] to-[#F4627E] py-3.5 text-sm font-bold text-white shadow-[0_12px_26px_-8px_rgba(244,98,126,0.75)] transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Checkout
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
