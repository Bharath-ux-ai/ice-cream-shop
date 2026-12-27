import { saveRecord } from './_lib/orderBackend.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const email = String(body.email || '').trim().toLowerCase()

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Valid email is required' })
    }

    const record = {
      id: `SC-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'newsletter',
      status: 'Subscribed',
      createdAt: new Date().toISOString(),
      customerName: 'Scoop Club Member',
      customerEmail: email,
      items: [],
      grandTotal: 0,
    }

    const savedTargets = await saveRecord(record)
    return res.status(200).json({ ok: true, id: record.id, savedTargets })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Unable to subscribe' })
  }
}
