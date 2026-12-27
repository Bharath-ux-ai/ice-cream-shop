import { dispatchOrderEmails, saveRecord } from './_lib/orderBackend.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const inquiryId = body.id || `EV-${Math.floor(1000 + Math.random() * 9000)}`
    const contactStr = String(body.contact || '').trim()
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactStr)

    const record = {
      id: inquiryId,
      type: 'catering',
      status: 'Received',
      createdAt: new Date().toISOString(),
      customerName: String(body.name || 'Guest').trim(),
      customerEmail: looksLikeEmail ? contactStr : String(body.email || '').trim(),
      phone: !looksLikeEmail ? contactStr : String(body.phone || '').trim(),
      packageName: String(body.packageName || 'Pastel Pop-Up Cart').trim(),
      eventDate: String(body.eventDate || '').trim(),
      guests: String(body.guests || '50').trim(),
      notes: String(body.notes || '').trim(),
      items: [],
      grandTotal: 0,
    }

    const [savedTargets, emailOutcome] = await Promise.all([
      saveRecord(record),
      dispatchOrderEmails(record),
    ])

    return res.status(200).json({
      ok: true,
      inquiry: {
        ...record,
        savedTargets,
        emailStatus: emailOutcome.emailStatus,
      },
      emailResults: emailOutcome.results,
    })
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Unable to process inquiry',
    })
  }
}
