import fs from 'node:fs/promises'
import path from 'node:path'

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function buildOrderEmailHtml(record, { recipientRole = 'owner' } = {}) {
  const isCatering = record.type === 'catering'
  const title = isCatering
    ? `Catering Request Confirmed — ${record.id}`
    : `Order Confirmed — ${record.id}`

  const headline =
    recipientRole === 'customer'
      ? isCatering
        ? `We received your event inquiry, ${escapeHtml(record.customerName)}!`
        : `Thank you for your order, ${escapeHtml(record.customerName)}!`
      : isCatering
        ? `New Event Catering Inquiry (${record.id})`
        : `New Store Order Confirmed (${record.id})`

  const subline =
    recipientRole === 'customer'
      ? 'We are churning it fresh at MELT & MELLOW. Here is your confirmation summary.'
      : 'A customer just submitted an order through the MELT & MELLOW storefront.'

  const itemsHtml = Array.isArray(record.items) && record.items.length > 0
    ? `
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        <thead>
          <tr style="border-bottom:1px solid #e9dcd6;text-align:left;font-size:12px;color:#7a5f58;text-transform:uppercase;">
            <th style="padding:8px 4px;">Item</th>
            <th style="padding:8px 4px;text-align:center;">Qty</th>
            <th style="padding:8px 4px;text-align:right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${record.items
            .map(
              (item) => `
                <tr style="border-bottom:1px solid #f4ece8;font-size:14px;">
                  <td style="padding:10px 4px;">
                    <strong>${escapeHtml(item.name)}</strong><br/>
                    <span style="font-size:12px;color:#7a5f58;">${escapeHtml(item.subtitle || '')}</span>
                  </td>
                  <td style="padding:10px 4px;text-align:center;">${Number(item.qty) || 1}</td>
                  <td style="padding:10px 4px;text-align:right;">₹${(Number(item.unitPrice) || 0) * (Number(item.qty) || 1)}</td>
                </tr>
              `
            )
            .join('')}
        </tbody>
      </table>
    `
    : ''

  return `
    <div style="font-family:'Helvetica Neue',Arial,sans-serif;background:#FFFBF7;color:#3B231E;padding:28px 18px;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #eadfd9;border-radius:20px;padding:28px;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#F2557E;">
          MELT &amp; MELLOW · ${escapeHtml(title)}
        </p>
        <h1 style="margin:10px 0 8px;font-size:24px;line-height:1.25;color:#3B231E;">${headline}</h1>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#6c524b;">${subline}</p>

        <div style="background:#FFEDCC;border-radius:14px;padding:14px 16px;font-size:13px;line-height:1.7;">
          <div><strong>Reference ID:</strong> ${escapeHtml(record.id)}</div>
          <div><strong>Customer:</strong> ${escapeHtml(record.customerName || 'Guest')}</div>
          ${record.phone ? `<div><strong>Phone / WhatsApp:</strong> ${escapeHtml(record.phone)}</div>` : ''}
          ${record.customerEmail ? `<div><strong>Email:</strong> ${escapeHtml(record.customerEmail)}</div>` : ''}
          ${
            isCatering
              ? `
                <div><strong>Package:</strong> ${escapeHtml(record.packageName)}</div>
                <div><strong>Guests:</strong> ${escapeHtml(record.guests)}</div>
                ${record.eventDate ? `<div><strong>Event Date:</strong> ${escapeHtml(record.eventDate)}</div>` : ''}
              `
              : `
                <div><strong>Fulfillment:</strong> ${record.fulfillment === 'delivery' ? 'Local Insulated Delivery' : 'Store Pickup'}</div>
                ${record.paymentMethod ? `<div><strong>Payment:</strong> ${escapeHtml(record.paymentMethod === 'upi' ? 'UPI / GPay / PhonePe' : 'Cash on Pickup / Delivery')}</div>` : ''}
                ${record.addressOrTime ? `<div><strong>${record.fulfillment === 'delivery' ? 'Address' : 'Pickup Time'}:</strong> ${escapeHtml(record.addressOrTime)}</div>` : ''}
              `
          }
          ${record.notes ? `<div><strong>Notes:</strong> ${escapeHtml(record.notes)}</div>` : ''}
        </div>

        ${itemsHtml}

        ${
          !isCatering
            ? `
              <div style="margin-top:16px;padding-top:12px;border-top:2px solid #3B231E;text-align:right;font-size:15px;">
                ${record.discount > 0 ? `<div style="color:#2e6e36;font-size:13px;">Promo (${escapeHtml(record.promoCode || 'DISCOUNT')}): -₹${record.discount}</div>` : ''}
                ${record.deliveryFee > 0 ? `<div style="color:#6c524b;font-size:13px;">Delivery: ₹${record.deliveryFee}</div>` : ''}
                <div style="font-size:18px;font-weight:800;margin-top:4px;">Total: ₹${record.grandTotal}</div>
              </div>
            `
            : ''
        }

        <p style="margin:22px 0 0;font-size:12px;color:#876e67;">
          Need quick updates? Chat on WhatsApp: +91 93453 64017 · 18 Pastel Lane, Creamery Square
        </p>
      </div>
    </div>
  `
}

async function sendViaResend({ to, subject, html, replyTo }) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !to) return { attempted: false }

  const from = process.env.BRAND_FROM_EMAIL || 'MELT & MELLOW <onboarding@resend.dev>'
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  })

  if (!resp.ok) {
    const errText = await resp.text()
    return { attempted: true, ok: false, provider: 'resend', error: errText }
  }
  const data = await resp.json()
  return { attempted: true, ok: true, provider: 'resend', id: data.id }
}

async function sendViaBrevo({ to, subject, html, replyTo }) {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey || !to) return { attempted: false }

  const senderEmail = process.env.OWNER_EMAIL || process.env.BRAND_FROM_EMAIL || 'hello@meltandmellow.com'
  const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'MELT & MELLOW', email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
  })

  if (!resp.ok) {
    const errText = await resp.text()
    return { attempted: true, ok: false, provider: 'brevo', error: errText }
  }
  return { attempted: true, ok: true, provider: 'brevo' }
}

async function sendViaWeb3Forms(record, subject) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY
  if (!accessKey) return { attempted: false }

  const summary = Array.isArray(record.items)
    ? record.items
        .map((i) => `${i.qty}x ${i.name} (${i.subtitle}) - ₹${i.unitPrice * i.qty}`)
        .join('\n')
    : `Package: ${record.packageName} (${record.guests} guests)`

  const resp = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: accessKey,
      subject,
      from_name: 'MELT & MELLOW Orders',
      name: record.customerName || 'Guest',
      email: record.customerEmail || process.env.OWNER_EMAIL || 'no-reply@meltandmellow.com',
      phone: record.phone || '',
      order_id: record.id,
      fulfillment: record.fulfillment || record.type,
      details: `${summary}\nTotal: ₹${record.grandTotal || 0}\nNotes: ${record.notes || '-'}`,
    }),
  })

  const data = await resp.json().catch(() => ({}))
  return {
    attempted: true,
    ok: Boolean(resp.ok && data.success),
    provider: 'web3forms',
    error: data.message,
  }
}

async function sendViaSmtp({ to, subject, html, replyTo }) {
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  if (!user || !pass || !to) return { attempted: false }

  try {
    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.default.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user, pass },
    })

    await transporter.sendMail({
      from: `"MELT & MELLOW" <${user}>`,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    })
    return { attempted: true, ok: true, provider: 'smtp' }
  } catch (err) {
    return { attempted: true, ok: false, provider: 'smtp', error: err.message }
  }
}

async function dispatchSingleEmail({ to, subject, html, replyTo }) {
  if (process.env.RESEND_API_KEY) {
    return sendViaResend({ to, subject, html, replyTo })
  }
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo({ to, subject, html, replyTo })
  }
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return sendViaSmtp({ to, subject, html, replyTo })
  }
  return { attempted: false }
}

export async function dispatchOrderEmails(record) {
  const ownerEmail = process.env.OWNER_EMAIL
  const isCatering = record.type === 'catering'
  const ownerSubject = isCatering
    ? `New Catering Request ${record.id} — ${record.customerName}`
    : `Order Confirmed ${record.id} — ₹${record.grandTotal} (${record.customerName})`
  const customerSubject = isCatering
    ? `Catering Inquiry Confirmed (${record.id}) — MELT & MELLOW`
    : `Order Confirmed (${record.id}) — MELT & MELLOW`

  const results = {
    owner: { attempted: false, ok: false },
    customer: { attempted: false, ok: false },
  }

  // Web3Forms sends straight to the account owner's configured email
  if (!process.env.RESEND_API_KEY && !process.env.BREVO_API_KEY && !(process.env.SMTP_USER && process.env.SMTP_PASS)) {
    if (process.env.WEB3FORMS_ACCESS_KEY) {
      results.owner = await sendViaWeb3Forms(record, ownerSubject)
    }
  } else {
    if (ownerEmail) {
      results.owner = await dispatchSingleEmail({
        to: ownerEmail,
        subject: ownerSubject,
        html: buildOrderEmailHtml(record, { recipientRole: 'owner' }),
        replyTo: record.customerEmail || undefined,
      })
    }

    if (record.customerEmail) {
      results.customer = await dispatchSingleEmail({
        to: record.customerEmail,
        subject: customerSubject,
        html: buildOrderEmailHtml(record, { recipientRole: 'customer' }),
        replyTo: ownerEmail || undefined,
      })
    }
  }

  const anySent = Boolean(results.owner.ok || results.customer.ok)
  const anyConfigured = Boolean(
    process.env.RESEND_API_KEY ||
      process.env.BREVO_API_KEY ||
      process.env.WEB3FORMS_ACCESS_KEY ||
      (process.env.SMTP_USER && process.env.SMTP_PASS)
  )

  return {
    emailStatus: anySent ? 'sent' : anyConfigured ? 'failed' : 'not_configured',
    results,
  }
}

export async function saveRecord(record) {
  const savedTargets = []

  // 1. Optional Supabase REST insert
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (supabaseUrl && supabaseKey) {
    try {
      const table = record.type === 'catering' ? 'catering_inquiries' : 'orders'
      const resp = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          order_id: record.id,
          type: record.type,
          customer_name: record.customerName,
          customer_email: record.customerEmail || null,
          phone: record.phone || null,
          fulfillment: record.fulfillment || null,
          address_or_time: record.addressOrTime || null,
          notes: record.notes || null,
          items: record.items || [],
          subtotal: record.subtotal || 0,
          delivery_fee: record.deliveryFee || 0,
          grand_total: record.grandTotal || 0,
          payload: record,
          created_at: record.createdAt,
        }),
      })
      if (resp.ok) savedTargets.push('supabase')
    } catch {
      // Keep fallback targets running
    }
  }

  // 2. Optional Google Apps Script / Zapier / Make webhook
  const webhookUrl = process.env.ORDER_WEBHOOK_URL
  if (webhookUrl) {
    try {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      })
      if (resp.ok) savedTargets.push('webhook')
    } catch {
      // Ignore webhook errors safely
    }
  }

  // 3. Local JSON log (when running outside read-only Vercel serverless)
  if (!process.env.VERCEL) {
    try {
      const dataDir = path.resolve(process.cwd(), 'data')
      const filePath = path.join(dataDir, 'orders.json')
      await fs.mkdir(dataDir, { recursive: true })
      let existing = []
      try {
        const raw = await fs.readFile(filePath, 'utf8')
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) existing = parsed
      } catch {
        existing = []
      }
      existing.unshift(record)
      await fs.writeFile(filePath, JSON.stringify(existing.slice(0, 500), null, 2), 'utf8')
      savedTargets.push('local-file')
    } catch {
      // Read-only filesystem ignored gracefully
    }
  }

  return savedTargets
}

export async function readLocalRecords() {
  if (process.env.VERCEL) return []
  try {
    const filePath = path.resolve(process.cwd(), 'data', 'orders.json')
    const raw = await fs.readFile(filePath, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}
