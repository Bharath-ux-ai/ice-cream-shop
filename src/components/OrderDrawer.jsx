import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import Button from './Button.jsx'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'
import { buildWhatsAppOrderUrl, submitOrder } from '../utils/orderService.js'

export default function OrderDrawer({ onNavigate }) {
  const { items, totalCount, subtotal, isOpen, closeDrawer, updateQty, removeItem, clearCart } =
    useCart()
  const [fulfillment, setFulfillment] = useState('pickup') // 'pickup' | 'delivery'
  const [paymentMethod, setPaymentMethod] = useState('upi') // 'upi' | 'cod'
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [addressOrTime, setAddressOrTime] = useState('')
  const [notes, setNotes] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState('')
  const [promoError, setPromoError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDrawer, isOpen])

  const discount = useMemo(() => {
    if (!appliedPromo || items.length === 0) return 0
    const rule = shopConfig.promoCodes[appliedPromo]
    if (!rule || subtotal < rule.minSubtotal) return 0
    return rule.type === 'percent'
      ? Math.round((subtotal * rule.value) / 100)
      : Math.min(subtotal, rule.value)
  }, [appliedPromo, items.length, subtotal])

  const freeDeliveryTarget = shopConfig.delivery.freeAbove
  const unlockedFreeDelivery = subtotal >= freeDeliveryTarget
  const remainingForFree = Math.max(0, freeDeliveryTarget - subtotal)
  const progressPct = Math.min(100, Math.round((subtotal / freeDeliveryTarget) * 100))

  const deliveryFee =
    fulfillment === 'delivery' && items.length > 0 && !unlockedFreeDelivery
      ? shopConfig.delivery.fee
      : 0
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee)

  if (!isOpen) return null

  const handleApplyPromo = (codeOverride) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase()
    setPromoError('')
    if (!code) return
    const rule = shopConfig.promoCodes[code]
    if (!rule) {
      setPromoError('Invalid code. Try SCOOP10 or SWEET50.')
      return
    }
    if (subtotal < rule.minSubtotal) {
      setPromoError(`Minimum order ${shopConfig.currency}${rule.minSubtotal} needed for ${code}.`)
      return
    }
    setAppliedPromo(code)
    setPromoInput(code)
  }

  const handleConfirmOrder = async (e) => {
    e.preventDefault()
    if (items.length === 0 || submitting) return
    setSubmitting(true)
    try {
      const savedOrder = await submitOrder({
        customerName: customerName || 'Guest',
        customerEmail,
        phone,
        fulfillment,
        paymentMethod,
        promoCode: discount > 0 ? appliedPromo : '',
        discount,
        addressOrTime,
        notes,
        items: items.map((item) => ({ ...item })),
        subtotal,
        deliveryFee,
        grandTotal,
      })
      setConfirmedOrder(savedOrder)
      setAppliedPromo('')
      setPromoInput('')
      clearCart()
      window.dispatchEvent(new CustomEvent('mm-orders-updated'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsAppOrder = () => {
    if (items.length === 0) return
    const url = buildWhatsAppOrderUrl({
      id: 'NEW',
      fulfillment,
      paymentMethod,
      promoCode: discount > 0 ? appliedPromo : '',
      discount,
      customerName,
      customerEmail,
      phone,
      addressOrTime,
      notes,
      items,
      deliveryFee,
      grandTotal,
    })
    window.open(url, '_blank', 'noopener')
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Scoop Box"
    >
      <div
        className="fixed inset-0 bg-cocoa/35 backdrop-blur-sm"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-milk text-cocoa shadow-2xl">
        <div className="flex items-center justify-between border-b border-cocoa/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={20} />
            <h2 className="font-display text-2xl font-black tracking-tight">Scoop Box</h2>
            {totalCount > 0 && (
              <span className="rounded-full bg-strawberry px-2.5 py-0.5 text-xs font-bold text-cocoa">
                {totalCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Scoop Box"
            className="rounded-full p-2 text-cocoa/70 transition-colors hover:bg-vanilla hover:text-cocoa"
          >
            <X size={20} />
          </button>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {confirmedOrder ? (
            <div className="rounded-3xl border border-cocoa/10 bg-pistachio/35 p-6 text-center">
              <CheckCircle2 size={42} className="mx-auto text-cocoa" />
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-cocoa/60">
                Order #{confirmedOrder.id}
              </p>
              <h3 className="mt-1 font-display text-2xl font-black">Order Confirmed!</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa/80">
                Thank you, {confirmedOrder.customerName}. Your{' '}
                {confirmedOrder.items?.reduce((s, i) => s + (i.qty || 1), 0) || 1} item(s) (
                {shopConfig.currency}
                {confirmedOrder.grandTotal}) via{' '}
                {confirmedOrder.paymentMethod === 'upi' ? 'UPI' : 'Cash'} for{' '}
                {confirmedOrder.fulfillment === 'pickup' ? 'store pickup' : 'insulated delivery'} are
                saved to your order history.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-milk/90 px-3.5 py-1.5 text-xs font-semibold text-cocoa">
                <Mail size={14} />
                {confirmedOrder.emailStatus === 'sent'
                  ? 'Order Confirmed email sent!'
                  : confirmedOrder.emailStatus === 'failed'
                    ? 'Saved locally · Email failed (check .env)'
                    : 'Saved! Configure email in .env for auto-mail'}
              </div>

              <div className="mt-6 grid gap-2.5">
                <Button
                  variant="outline"
                  className="w-full !bg-milk"
                  onClick={() => window.open(buildWhatsAppOrderUrl(confirmedOrder), '_blank', 'noopener')}
                >
                  <MessageCircle size={17} /> Send Receipt via WhatsApp
                </Button>
                <Button
                  variant="soft"
                  className="w-full"
                  onClick={() => {
                    setConfirmedOrder(null)
                    closeDrawer()
                    onNavigate?.('/orders')
                  }}
                >
                  <ReceiptText size={17} /> View Saved Orders
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null)
                    closeDrawer()
                  }}
                  className="mt-1 text-xs font-semibold text-cocoa/65 underline underline-offset-4 hover:text-cocoa"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-vanilla">
                <ShoppingBag size={26} className="text-cocoa/60" />
              </div>
              <p className="mt-4 font-display text-2xl font-bold">Your Scoop Box is empty</p>
              <p className="mt-2 max-w-xs text-sm text-cocoa/70">
                Add signature scoops, hand-rolled waffle cones, or 500ml party tubs from the menu.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <Button
                  href="/menu"
                  variant="soft"
                  onClick={(e) => {
                    closeDrawer()
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/menu')
                    }
                  }}
                >
                  Browse Menu
                </Button>
                <Button
                  href="/orders"
                  variant="outline"
                  onClick={(e) => {
                    closeDrawer()
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate('/orders')
                    }
                  }}
                >
                  Past Orders
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Free Delivery Progress Bar */}
              <div className="rounded-2xl border border-cocoa/10 bg-vanilla/60 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-cocoa">
                  <Truck size={15} className="shrink-0 text-berry" />
                  {unlockedFreeDelivery ? (
                    <span>Unlocked FREE cold-pack local delivery!</span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong>
                        {shopConfig.currency}
                        {remainingForFree}
                      </strong>{' '}
                      more for FREE insulated delivery
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-milk">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF9DB4] to-berry transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3.5 rounded-2xl border border-cocoa/10 bg-vanilla/45 p-3.5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-base font-bold leading-tight">{item.name}</p>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-cocoa/45 hover:text-cocoa"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-cocoa/70">{item.subtitle}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-cocoa/15 bg-milk px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="p-1 text-cocoa/75 hover:text-cocoa"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="min-w-[1.2rem] text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="p-1 text-cocoa/75 hover:text-cocoa"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <p className="font-display text-sm font-black tabular-nums">
                          {shopConfig.currency}
                          {item.unitPrice * item.qty}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code Box */}
              <div className="rounded-2xl border border-cocoa/10 bg-milk p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-cocoa/70">
                    <Tag size={13} /> Promo Code
                  </span>
                  {!appliedPromo && (
                    <div className="flex gap-1.5">
                      {['SCOOP10', 'SWEET50'].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleApplyPromo(code)}
                          className="rounded-full bg-vanilla px-2.5 py-0.5 text-[10px] font-bold text-cocoa hover:bg-strawberry/45"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {appliedPromo ? (
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-pistachio/45 px-3 py-2 text-xs font-bold text-cocoa">
                    <span>
                      {appliedPromo} applied (-{shopConfig.currency}
                      {discount})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo('')
                        setPromoInput('')
                        setPromoError('')
                      }}
                      className="underline underline-offset-2 hover:text-berry"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter code (e.g. SCOOP10)"
                      className="min-w-0 flex-1 rounded-xl border border-cocoa/15 bg-vanilla/30 px-3 py-2 text-xs uppercase placeholder:normal-case placeholder:text-cocoa/45"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyPromo()}
                      className="rounded-xl bg-cocoa px-3.5 py-2 text-xs font-bold text-milk hover:bg-berry"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && <p className="mt-1.5 text-[11px] font-medium text-berry">{promoError}</p>}
              </div>

              {/* Fulfillment toggle, Payment method & checkout inputs */}
              <form
                id="scoop-checkout-form"
                onSubmit={handleConfirmOrder}
                className="space-y-3 border-t border-cocoa/10 pt-5"
              >
                <div className="grid grid-cols-2 gap-2 rounded-full bg-vanilla p-1">
                  {[
                    { id: 'pickup', label: 'Store Pickup' },
                    { id: 'delivery', label: 'Local Delivery' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setFulfillment(mode.id)}
                      className={`rounded-full py-2 text-xs font-bold transition-colors ${
                        fulfillment === mode.id ? 'bg-cocoa text-milk' : 'text-cocoa/75'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {/* Payment Method */}
                <div className="grid grid-cols-2 gap-2">
                  {shopConfig.paymentMethods.map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        paymentMethod === pm.id
                          ? 'border-cocoa bg-vanilla text-cocoa'
                          : 'border-cocoa/15 bg-milk text-cocoa/70 hover:bg-vanilla/40'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
                {paymentMethod === 'upi' && (
                  <p className="rounded-xl bg-lavender/35 px-3 py-2 text-[11px] text-cocoa/80">
                    Pay via GPay / PhonePe / UPI on <strong>{shopConfig.phone}</strong> at pickup or delivery.
                  </p>
                )}

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-cocoa/15 bg-milk px-3.5 py-2.5 text-sm placeholder:text-cocoa/45"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email (for Order Confirmed receipt)"
                  className="w-full rounded-xl border border-cocoa/15 bg-milk px-3.5 py-2.5 text-sm placeholder:text-cocoa/45"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp number"
                  className="w-full rounded-xl border border-cocoa/15 bg-milk px-3.5 py-2.5 text-sm placeholder:text-cocoa/45"
                />
                <input
                  type="text"
                  required
                  value={addressOrTime}
                  onChange={(e) => setAddressOrTime(e.target.value)}
                  placeholder={
                    fulfillment === 'pickup' ? 'Preferred pickup time (e.g. 5:30 PM)' : 'Delivery address'
                  }
                  className="w-full rounded-xl border border-cocoa/15 bg-milk px-3.5 py-2.5 text-sm placeholder:text-cocoa/45"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergies or cone/dry-ice packing notes (optional)"
                  className="w-full rounded-xl border border-cocoa/15 bg-milk px-3.5 py-2 text-sm placeholder:text-cocoa/45"
                />
              </form>
            </div>
          )}
        </div>

        {items.length > 0 && !confirmedOrder && (
          <div className="border-t border-cocoa/10 bg-vanilla/45 px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-cocoa/75">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {shopConfig.currency}
                  {subtotal}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700">
                  <span>Promo ({appliedPromo})</span>
                  <span className="tabular-nums">
                    -{shopConfig.currency}
                    {discount}
                  </span>
                </div>
              )}
              {fulfillment === 'delivery' && (
                <div className="flex justify-between text-cocoa/75">
                  <span>Insulated Cold-Pack Delivery</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? (
                      <span className="font-bold text-emerald-700">FREE</span>
                    ) : (
                      `${shopConfig.currency}${deliveryFee}`
                    )}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1 font-display text-lg font-black">
                <span>Total</span>
                <span className="tabular-nums">
                  {shopConfig.currency}
                  {grandTotal}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5">
              <Button type="submit" form="scoop-checkout-form" disabled={submitting} className="w-full">
                {submitting ? 'Confirming Order...' : 'Confirm Order'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleWhatsAppOrder}
                className="w-full !bg-milk"
              >
                <MessageCircle size={17} /> Send Order via WhatsApp
              </Button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
