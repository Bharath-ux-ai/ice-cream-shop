import { shopConfig } from '../data/shopConfig.js'

const ORDERS_STORAGE_KEY = 'melt-and-mellow-orders-history'

export function getSavedOrders() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function persistOrderLocally(orderRecord) {
  if (typeof window === 'undefined') return []
  const existing = getSavedOrders().filter((o) => o.id !== orderRecord.id)
  const next = [orderRecord, ...existing].slice(0, 50)
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next
}

export function updateLocalOrderStatus(orderId, status) {
  if (typeof window === 'undefined') return []
  const next = getSavedOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order
  )
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next
}

export async function fetchServerOrders() {
  try {
    const res = await fetch('/api/order')
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data.orders) ? data.orders : []
  } catch {
    return []
  }
}

export async function submitOrder(payload) {
  const orderId = `MM-${Math.floor(1000 + Math.random() * 9000)}`
  const baseOrder = {
    id: orderId,
    type: 'order',
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
    ...payload,
    savedTargets: ['browser'],
    emailStatus: 'pending',
  }

  try {
    const response = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(baseOrder),
    })

    if (response.ok) {
      const data = await response.json()
      const finalOrder = {
        ...baseOrder,
        ...(data.order || {}),
        savedTargets: ['browser', ...((data.order && data.order.savedTargets) || [])],
      }
      persistOrderLocally(finalOrder)
      return finalOrder
    }
  } catch {
    // Offline or static preview fallback below
  }

  const fallbackOrder = {
    ...baseOrder,
    emailStatus: 'not_configured',
  }
  persistOrderLocally(fallbackOrder)
  return fallbackOrder
}

export async function submitCateringInquiry(payload) {
  const inquiryId = `EV-${Math.floor(1000 + Math.random() * 9000)}`
  const baseInquiry = {
    id: inquiryId,
    type: 'catering',
    status: 'Received',
    createdAt: new Date().toISOString(),
    customerName: payload.name || 'Guest',
    packageName: payload.packageName,
    eventDate: payload.eventDate,
    guests: payload.guests,
    contact: payload.contact,
    notes: payload.notes,
    savedTargets: ['browser'],
    emailStatus: 'pending',
  }

  try {
    const response = await fetch('/api/catering', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, id: inquiryId }),
    })

    if (response.ok) {
      const data = await response.json()
      const finalRecord = {
        ...baseInquiry,
        ...(data.inquiry || {}),
        savedTargets: ['browser', ...((data.inquiry && data.inquiry.savedTargets) || [])],
      }
      persistOrderLocally(finalRecord)
      return finalRecord
    }
  } catch {
    // Fallback below
  }

  const fallbackRecord = { ...baseInquiry, emailStatus: 'not_configured' }
  persistOrderLocally(fallbackRecord)
  return fallbackRecord
}

export async function subscribeNewsletter(email) {
  try {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    if (res.ok) return await res.json()
  } catch {
    // Ignore network errors cleanly for static previews
  }
  return { ok: true, id: 'LOCAL' }
}

export function buildWhatsAppOrderUrl(order) {
  const lines = Array.isArray(order.items)
    ? order.items.map(
        (item) =>
          `• ${item.qty}x ${item.name} (${item.subtitle}) — ${shopConfig.currency}${item.unitPrice * item.qty}`
      )
    : []

  const text = [
    `Order ${order.id} — ${shopConfig.brandName} (${order.fulfillment === 'pickup' ? 'Store Pickup' : 'Local Delivery'})`,
    order.customerName ? `Name: ${order.customerName}` : '',
    order.phone ? `Phone: ${order.phone}` : '',
    order.customerEmail ? `Email: ${order.customerEmail}` : '',
    order.paymentMethod
      ? `Payment: ${order.paymentMethod === 'upi' ? 'UPI / GPay / PhonePe' : 'Cash on Pickup / Delivery'}`
      : '',
    order.addressOrTime
      ? `${order.fulfillment === 'pickup' ? 'Pickup Time' : 'Delivery Address'}: ${order.addressOrTime}`
      : '',
    '',
    ...lines,
    order.discount > 0 ? `Promo (${order.promoCode}): -${shopConfig.currency}${order.discount}` : '',
    order.deliveryFee > 0 ? `Insulated Delivery: ${shopConfig.currency}${order.deliveryFee}` : '',
    `Total: ${shopConfig.currency}${order.grandTotal}`,
    order.notes ? `Notes: ${order.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return `https://wa.me/${shopConfig.whatsappNumber}?text=${encodeURIComponent(text)}`
}
