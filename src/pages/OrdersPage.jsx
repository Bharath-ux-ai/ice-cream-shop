import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Mail,
  MessageCircle,
  PartyPopper,
  Printer,
  ReceiptText,
  RotateCcw,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'
import {
  buildWhatsAppOrderUrl,
  fetchServerOrders,
  getSavedOrders,
  updateLocalOrderStatus,
} from '../utils/orderService.js'

function formatOrderTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export default function OrdersPage({ onNavigate }) {
  const [records, setRecords] = useState(() => getSavedOrders())
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')
  const { addItem, openDrawer } = useCart()

  const refreshOrders = useCallback(async () => {
    const local = getSavedOrders()
    const server = await fetchServerOrders()
    const mergedMap = new Map()
    for (const r of [...local, ...server]) {
      if (r?.id && r.type !== 'newsletter' && !mergedMap.has(r.id)) {
        mergedMap.set(r.id, r)
      }
    }
    const sorted = Array.from(mergedMap.values()).sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    setRecords(sorted)
  }, [])

  useEffect(() => {
    refreshOrders()
    const onUpdated = () => refreshOrders()
    window.addEventListener('mm-orders-updated', onUpdated)
    return () => window.removeEventListener('mm-orders-updated', onUpdated)
  }, [refreshOrders])

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return records.filter((rec) => {
      const matchesType =
        filterType === 'all' ||
        (filterType === 'orders' && rec.type !== 'catering') ||
        (filterType === 'catering' && rec.type === 'catering')
      const matchesQuery =
        !q ||
        String(rec.id || '').toLowerCase().includes(q) ||
        String(rec.customerName || '').toLowerCase().includes(q) ||
        String(rec.phone || '').toLowerCase().includes(q)
      return matchesType && matchesQuery
    })
  }, [filterType, records, searchQuery])

  const handleReorder = (order) => {
    if (!Array.isArray(order.items)) return
    order.items.forEach((item) => addItem(item))
    openDrawer()
  }

  const handleCancelOrder = (orderId) => {
    updateLocalOrderStatus(orderId, 'Cancelled')
    refreshOrders()
  }

  return (
    <>
      <PageHero
        eyebrow="Orders & Receipts"
        title="Your saved orders & confirmations."
        description="Every confirmed Scoop Box order and event inquiry is stored here with its reference number, item breakdown, and one-tap WhatsApp support."
        tint="from-[#E4F4D6] via-[#FFF9F4] to-[#FFE7EE]"
        onNavigate={onNavigate}
        actions={
          <>
            <Button
              href="/menu"
              variant="soft"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/menu')
                }
              }}
            >
              <ShoppingBag size={17} /> Order More Scoops
            </Button>
            <Button
              href={`https://wa.me/${shopConfig.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="!bg-milk/85"
            >
              <MessageCircle size={17} /> WhatsApp Support
            </Button>
          </>
        }
      />

      <section className="section-y bg-milk">
        <div className="container-x max-w-4xl">
          {records.length > 0 && (
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa/45"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, name or phone..."
                  aria-label="Search orders"
                  className="w-full rounded-full border border-cocoa/15 bg-vanilla/40 py-2.5 pl-10 pr-4 text-sm placeholder:text-cocoa/45"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'orders', label: 'Scoop Orders' },
                  { id: 'catering', label: 'Catering' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterType(tab.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      filterType === tab.id
                        ? 'bg-cocoa text-milk'
                        : 'border border-cocoa/15 bg-milk text-cocoa/75 hover:bg-vanilla/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/15 bg-vanilla/50 px-4 py-2 text-xs font-semibold text-cocoa hover:bg-vanilla"
                >
                  <Printer size={14} /> Print
                </button>
              </div>
            </div>
          )}

          {records.length === 0 ? (
            <div className="rounded-[2.5rem] border border-cocoa/10 bg-vanilla/45 p-10 text-center sm:p-14">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-milk shadow-sm">
                <ReceiptText size={28} className="text-cocoa/60" />
              </div>
              <h2 className="mt-5 font-display text-3xl font-black">No confirmed orders yet</h2>
              <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-cocoa/75">
                Pick your favourite scoops or build a 3-scoop creation in the Menu. Once you confirm an order, your receipt and confirmation status will appear right here.
              </p>
              <Button
                href="/menu"
                variant="soft"
                className="mt-7"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/menu')
                  }
                }}
              >
                Explore Menu
              </Button>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-[2rem] border border-cocoa/10 bg-vanilla/45 p-10 text-center">
              <p className="font-display text-2xl font-bold">No matching orders</p>
              <p className="mt-1.5 text-sm text-cocoa/70">Try clearing your search or tab filter.</p>
            </div>
          ) : (
            <ul className="space-y-6">
              {filteredRecords.map((rec) => {
                const isCatering = rec.type === 'catering'
                const isCancelled = rec.status === 'Cancelled'
                return (
                  <li
                    key={rec.id}
                    className="overflow-hidden rounded-[2rem] border border-cocoa/10 bg-vanilla/35 p-6 shadow-sm sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cocoa/10 pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-cocoa ${
                              isCancelled ? 'bg-strawberry/70' : 'bg-pistachio'
                            }`}
                          >
                            {isCancelled ? (
                              <XCircle size={13} />
                            ) : isCatering ? (
                              <PartyPopper size={13} />
                            ) : (
                              <CheckCircle2 size={13} />
                            )}
                            {rec.status || 'Confirmed'}
                          </span>
                          <span className="rounded-full bg-milk px-3 py-1 text-xs font-bold tracking-wider text-cocoa">
                            #{rec.id}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-milk px-3 py-1 text-xs font-medium text-cocoa/75">
                            <Mail size={12} />
                            {rec.emailStatus === 'sent'
                              ? 'Email Confirmation Sent'
                              : 'Receipt Saved'}
                          </span>
                        </div>
                        <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-cocoa/60">
                          <Calendar size={13} /> {formatOrderTime(rec.createdAt)}
                        </p>
                      </div>

                      {!isCatering && (
                        <div className="text-right">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-cocoa/55">
                            {rec.fulfillment === 'delivery' ? 'Local Delivery' : 'Store Pickup'} ·{' '}
                            {rec.paymentMethod === 'cod' ? 'Cash' : 'UPI'}
                          </p>
                          <p className="font-display text-2xl font-black tabular-nums">
                            {shopConfig.currency}
                            {rec.grandTotal}
                          </p>
                          {rec.discount > 0 && (
                            <p className="text-xs font-semibold text-emerald-700">
                              Saved {shopConfig.currency}
                              {rec.discount} ({rec.promoCode})
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                      <div className="space-y-1 text-cocoa/80">
                        <p>
                          <strong className="text-cocoa">Customer:</strong> {rec.customerName || 'Guest'}
                        </p>
                        {rec.phone && (
                          <p>
                            <strong className="text-cocoa">Phone:</strong> {rec.phone}
                          </p>
                        )}
                        {rec.customerEmail && (
                          <p>
                            <strong className="text-cocoa">Email:</strong> {rec.customerEmail}
                          </p>
                        )}
                      </div>
                      <div className="space-y-1 text-cocoa/80">
                        {isCatering ? (
                          <>
                            <p>
                              <strong className="text-cocoa">Package:</strong> {rec.packageName}
                            </p>
                            <p>
                              <strong className="text-cocoa">Guests:</strong> {rec.guests}
                              {rec.eventDate ? ` · ${rec.eventDate}` : ''}
                            </p>
                          </>
                        ) : (
                          rec.addressOrTime && (
                            <p>
                              <strong className="text-cocoa">
                                {rec.fulfillment === 'delivery' ? 'Address:' : 'Pickup Time:'}
                              </strong>{' '}
                              {rec.addressOrTime}
                            </p>
                          )
                        )}
                        {rec.notes && (
                          <p>
                            <strong className="text-cocoa">Notes:</strong> {rec.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {!isCatering && Array.isArray(rec.items) && rec.items.length > 0 && (
                      <ul className="mt-5 divide-y divide-cocoa/10 rounded-2xl border border-cocoa/10 bg-milk px-4">
                        {rec.items.map((item, idx) => (
                          <li
                            key={`${item.key || item.name}-${idx}`}
                            className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-cocoa">
                                {item.qty}× {item.name}
                              </p>
                              <p className="text-xs text-cocoa/65">{item.subtitle}</p>
                            </div>
                            <span className="font-bold tabular-nums">
                              {shopConfig.currency}
                              {item.unitPrice * item.qty}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3">
                      {!isCatering && (
                        <>
                          <Button
                            variant="outline"
                            className="!bg-milk !px-4 !py-2.5 !text-xs"
                            onClick={() =>
                              window.open(buildWhatsAppOrderUrl(rec), '_blank', 'noopener')
                            }
                          >
                            <MessageCircle size={15} /> Send via WhatsApp
                          </Button>
                          <Button
                            variant="soft"
                            className="!px-4 !py-2.5 !text-xs"
                            onClick={() => handleReorder(rec)}
                          >
                            <RotateCcw size={15} /> Reorder
                          </Button>
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(rec.id)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/15 px-4 py-2 text-xs font-semibold text-cocoa/70 transition-colors hover:bg-strawberry/35 hover:text-cocoa"
                            >
                              <XCircle size={14} /> Cancel Order
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
