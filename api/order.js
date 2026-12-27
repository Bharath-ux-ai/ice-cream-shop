import { dispatchOrderEmails, readLocalRecords, saveRecord } from './_lib/orderBackend.js'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const records = await readLocalRecords()
    return res.status(200).json({
      ok: true,
      orders: records.filter((r) => r.type !== 'newsletter'),
    })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const items = Array.isArray(body.items) ? body.items : []

    if (items.length === 0) {
      return res.status(400).json({ ok: false, error: 'Scoop Box cannot be empty' })
    }

    const orderId = body.id || `MM-${Math.floor(1000 + Math.random() * 9000)}`
    const record = {
      id: orderId,
      type: 'order',
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      customerName: String(body.customerName || 'Guest').trim(),
      customerEmail: String(body.customerEmail || '').trim(),
      phone: String(body.phone || '').trim(),
      fulfillment: body.fulfillment === 'delivery' ? 'delivery' : 'pickup',
      paymentMethod: body.paymentMethod === 'cod' ? 'cod' : 'upi',
      promoCode: String(body.promoCode || '').trim(),
      discount: Number(body.discount) || 0,
      addressOrTime: String(body.addressOrTime || '').trim(),
      notes: String(body.notes || '').trim(),
      items,
      subtotal: Number(body.subtotal) || 0,
      deliveryFee: Number(body.deliveryFee) || 0,
      grandTotal: Number(body.grandTotal) || 0,
    }

    const [savedTargets, emailOutcome] = await Promise.all([
      saveRecord(record),
      dispatchOrderEmails(record),
    ])

    return res.status(200).json({
      ok: true,
      order: {
        ...record,
        savedTargets,
        emailStatus: emailOutcome.emailStatus,
      },
      emailResults: emailOutcome.results,
    })
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Unable to process order',
    })
  }
}
