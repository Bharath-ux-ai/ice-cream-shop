import { useEffect, useRef, useState } from 'react'
import { Check, CheckCircle2, MessageCircle, PartyPopper, Star } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import Button from '../components/Button.jsx'
import { shopConfig } from '../data/shopConfig.js'
import { gsap, createScrollReveal } from '../animations/scrollAnimations.js'
import { submitCateringInquiry } from '../utils/orderService.js'

export default function CateringSection() {
  const sectionRef = useRef(null)
  const headRef = useRef(null)
  const cardsRef = useRef(null)
  const [selectedPkg, setSelectedPkg] = useState(shopConfig.cateringPackages[1].name)
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [guests, setGuests] = useState('50')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submittedRecord, setSubmittedRecord] = useState(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      createScrollReveal(headRef.current, section, { y: 24 })
      if (cardsRef.current) {
        createScrollReveal(cardsRef.current.children, cardsRef.current, {
          y: 32,
          stagger: 0.09,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const record = await submitCateringInquiry({
        packageName: selectedPkg,
        name,
        contact,
        eventDate,
        guests,
        notes,
      })
      setSubmittedRecord(record)
      window.dispatchEvent(new CustomEvent('mm-orders-updated'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsAppQuote = () => {
    const text = encodeURIComponent(
      [
        `Hi ${shopConfig.brandName}! I'd like a catering quote:`,
        `Package: ${selectedPkg}`,
        name ? `Name: ${name}` : '',
        contact ? `Contact: ${contact}` : '',
        eventDate ? `Event Date: ${eventDate}` : '',
        guests ? `Estimated Guests: ${guests}` : '',
        notes ? `Notes: ${notes}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    )
    window.open(`https://wa.me/${shopConfig.whatsappNumber}?text=${text}`, '_blank', 'noopener')
  }

  return (
    <section id="catering" ref={sectionRef} className="section-y bg-vanilla">
      <div className="container-x">
        {/* Freshness & Kitchen Standards Strip */}
        <ul className="mb-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shopConfig.promises.map((p) => (
            <li
              key={p.title}
              className="rounded-3xl border border-cocoa/10 bg-milk p-6"
            >
              <p className="font-display text-lg font-bold text-cocoa">{p.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-cocoa/75">{p.text}</p>
            </li>
          ))}
        </ul>

        {/* Party & Events Catering */}
        <div ref={headRef} className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="eyebrow-pill mb-5">
              <PartyPopper size={13} /> Events &amp; Bulk Tubs
            </span>
            <SectionHeading
              title="Bring the scoop cart to your celebration."
              text="Weddings, birthdays, office treats, and house parties—complete with insulated dry-ice tubs or live waffle-cone servers."
            />
          </div>
        </div>

        <ul ref={cardsRef} className="mt-12 grid gap-6 lg:grid-cols-3">
          {shopConfig.cateringPackages.map((pkg) => {
            const active = selectedPkg === pkg.name
            return (
              <li key={pkg.id}>
                <article
                  className={`flex h-full flex-col justify-between rounded-[2rem] border p-7 transition-shadow ${
                    active
                      ? 'border-cocoa bg-milk shadow-[0_24px_45px_-28px_rgba(73,52,47,0.38)]'
                      : `border-cocoa/10 ${pkg.tint}`
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-milk/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cocoa">
                        {pkg.serves}
                      </span>
                      {pkg.featured && (
                        <span className="rounded-full bg-cocoa px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-milk">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <h3 className="mt-5 text-2xl font-black tracking-tight">{pkg.name}</h3>
                    <p className="mt-2 font-display text-3xl font-black text-cocoa">{pkg.price}</p>
                    <ul className="mt-5 space-y-2.5 text-sm text-cocoa/80">
                      {pkg.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check size={16} className="mt-0.5 shrink-0 text-cocoa" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    variant={active ? 'primary' : 'outline'}
                    className="mt-7 w-full !bg-opacity-100"
                    onClick={() => {
                      setSelectedPkg(pkg.name)
                      setSubmittedRecord(null)
                    }}
                  >
                    {active ? 'Selected for Inquiry' : 'Choose Package'}
                  </Button>
                </article>
              </li>
            )
          })}
        </ul>

        {/* Quick Booking / Quote Form */}
        <div className="mt-12 rounded-[2.25rem] border border-cocoa/10 bg-milk p-7 sm:p-10">
          {submittedRecord ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle2 size={42} className="text-cocoa" />
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-cocoa/55">
                Inquiry #{submittedRecord.id}
              </p>
              <h3 className="mt-1 text-2xl font-black">Catering Inquiry Received!</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-cocoa/75">
                Thanks {name || 'there'}! We saved your request for <strong>{selectedPkg}</strong> (
                {guests} guests). Our event team will confirm flavour availability shortly.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button onClick={handleWhatsAppQuote}>
                  <MessageCircle size={17} /> Send Directly on WhatsApp
                </Button>
                <Button variant="outline" onClick={() => setSubmittedRecord(null)}>
                  Edit Request
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cocoa/55">
                  Selected Package: {selectedPkg}
                </p>
                <h3 className="mt-1.5 text-2xl font-black sm:text-3xl">Book an event or bulk tub order</h3>
                <p className="mt-2 text-sm text-cocoa/75">
                  Tell us your date and guest count—we’ll suggest the ideal flavour lineup.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-xl border border-cocoa/15 bg-vanilla/45 px-4 py-3 text-sm placeholder:text-cocoa/45"
                  />
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Phone or email"
                    className="rounded-xl border border-cocoa/15 bg-vanilla/45 px-4 py-3 text-sm placeholder:text-cocoa/45"
                  />
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    aria-label="Event date"
                    className="rounded-xl border border-cocoa/15 bg-vanilla/45 px-4 py-3 text-sm text-cocoa"
                  />
                  <input
                    type="number"
                    min="10"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    placeholder="Guest count"
                    className="rounded-xl border border-cocoa/15 bg-vanilla/45 px-4 py-3 text-sm placeholder:text-cocoa/45"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred flavours, venue area, or waffle-cone setup notes..."
                  className="w-full rounded-xl border border-cocoa/15 bg-vanilla/45 px-4 py-3 text-sm placeholder:text-cocoa/45"
                />
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting ? 'Saving Request...' : 'Request Event Quote'}
                  </Button>
                  <Button type="button" variant="outline" onClick={handleWhatsAppQuote}>
                    <MessageCircle size={17} /> WhatsApp
                  </Button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Customer Love */}
        <div className="mt-20">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cocoa/60">
            <Star size={14} className="fill-cocoa text-cocoa" /> Loved by Scoop Regulars
          </div>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {shopConfig.reviews.map((r) => (
              <li
                key={r.author}
                className="flex flex-col justify-between rounded-3xl border border-cocoa/10 bg-milk p-7"
              >
                <p className="text-base leading-relaxed text-cocoa/85">“{r.quote}”</p>
                <div className="mt-5 flex items-center justify-between border-t border-cocoa/10 pt-4 text-xs">
                  <span className="font-bold text-cocoa">{r.author}</span>
                  <span className="rounded-full bg-vanilla px-3 py-1 font-medium text-cocoa/70">
                    {r.tag}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
