import { useEffect, useState } from 'react'
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import Button from './Button.jsx'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'

export default function OrderDrawer({ onNavigate }) {
  const { items, totalCount, subtotal, isOpen, closeDrawer, updateQty, removeItem, clearCart } =
    useCart()
  const [fulfillment, setFulfillment] = useState('pickup') // 'pickup' | 'delivery'
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [addressOrTime, setAddressOrTime] = useState('')
  const [notes, setNotes] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDrawer, isOpen])

  if (!isOpen) return null

  const deliveryFee = fulfillment === 'delivery' && items.length > 0 ? 45 : 0
  const grandTotal = subtotal + deliveryFee

  const buildOrderSummary = () => {
    const lines = items.map(
      (item) =>
        `• ${item.qty}x ${item.name} (${item.subtitle}) — ${shopConfig.currency}${item.unitPrice * item.qty}`
    )
    return [
      `New ${shopConfig.brandName} Order (${fulfillment === 'pickup' ? 'Store Pickup' : 'Local Delivery'})`,
      customerName ? `Name: ${customerName}` : '',
      phone ? `Phone: ${phone}` : '',
      addressOrTime
        ? `${fulfillment === 'pickup' ? 'Pickup Time' : 'Delivery Address'}: ${addressOrTime}`
        : '',
      '',
      ...lines,
      deliveryFee > 0 ? `Insulated Delivery: ${shopConfig.currency}${deliveryFee}` : '',
      `Total: ${shopConfig.currency}${grandTotal}`,
      notes ? `Notes: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  }

  const handleConfirmOrder = (e) => {
    e.preventDefault()
    if (items.length === 0) return
    const orderId = `MM-${Math.floor(1000 + Math.random() * 9000)}`
    setConfirmedOrder({
      id: orderId,
      total: grandTotal,
      fulfillment,
      count: totalCount,
      name: customerName || 'Guest',
    })
    clearCart()
  }

  const handleWhatsAppOrder = () => {
    if (items.length === 0) return
    const text = encodeURIComponent(buildOrderSummary())
    window.open(`https://wa.me/${shopConfig.whatsappNumber}?text=${text}`, '_blank', 'noopener')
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

        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
          {confirmedOrder ? (
            <div className="rounded-3xl border border-cocoa/10 bg-pistachio/35 p-6 text-center">
              <CheckCircle2 size={42} className="mx-auto text-cocoa" />
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-cocoa/60">
                Order #{confirmedOrder.id}
              </p>
              <h3 className="mt-1 font-display text-2xl font-black">We’re scooping it fresh!</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa/80">
                Thank you, {confirmedOrder.name}. Your {confirmedOrder.count} item(s) ({shopConfig.currency}
                {confirmedOrder.total}) for{' '}
                {confirmedOrder.fulfillment === 'pickup' ? 'store pickup' : 'insulated delivery'} are
                logged.
              </p>
              <Button
                className="mt-6 w-full"
                onClick={() => {
                  setConfirmedOrder(null)
                  closeDrawer()
                }}
              >
                Done
              </Button>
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
              <Button
                href="/#flavours"
                variant="soft"
                className="mt-6"
                onClick={(e) => {
                  closeDrawer()
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/#flavours')
                  }
                }}
              >
                Browse Flavours
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="space-y-3.5">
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

              {/* Fulfillment toggle & checkout inputs */}
              <form id="scoop-checkout-form" onSubmit={handleConfirmOrder} className="space-y-3.5 border-t border-cocoa/10 pt-5">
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

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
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
              {deliveryFee > 0 && (
                <div className="flex justify-between text-cocoa/75">
                  <span>Insulated Cold-Pack Delivery</span>
                  <span className="tabular-nums">
                    {shopConfig.currency}
                    {deliveryFee}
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
              <Button type="submit" form="scoop-checkout-form" className="w-full">
                Confirm Order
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
