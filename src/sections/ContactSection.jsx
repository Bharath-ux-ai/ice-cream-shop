import { useEffect, useRef, useState } from 'react'
import { MapPin, Clock, Mail, Phone, Copy, Check, ExternalLink, MessageCircle } from 'lucide-react'
import SectionHeading from '../components/SectionHeading.jsx'
import Button from '../components/Button.jsx'
import { shopConfig } from '../data/shopConfig.js'
import { gsap, createScrollReveal } from '../animations/scrollAnimations.js'

function isShopOpenNow() {
  const hour = new Date().getHours()
  return hour >= shopConfig.hours.openHour && hour < shopConfig.hours.closeHour
}

export default function ContactSection() {
  const sectionRef = useRef(null)
  const headRef = useRef(null)
  const listRef = useRef(null)
  const [copied, setCopied] = useState(false)
  const [openNow, setOpenNow] = useState(true)

  useEffect(() => {
    setOpenNow(isShopOpenNow())
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      createScrollReveal(headRef.current, section, { y: 24 })
      if (listRef.current) {
        createScrollReveal(listRef.current.children, listRef.current, {
          y: 28,
          stagger: 0.1,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${shopConfig.addressLine1}, ${shopConfig.addressLine2}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable cleanly ignored
    }
  }

  return (
    <section id="visit" ref={sectionRef} className="section-y bg-lavender">
      <div className="container-x">
        <div ref={headRef} className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="eyebrow-pill mb-5">
              <span
                className={`h-2 w-2 rounded-full ${openNow ? 'bg-emerald-600' : 'bg-cocoa/45'}`}
              />
              {openNow ? 'Open Now for Scoops & Tubs' : 'Opens Daily at 11:00 AM'}
            </span>
            <SectionHeading
              title="Come say hello."
              text="Drop by the pastel parlour for fresh hand-rolled cones, tasting flights, or cold-packed take-home tubs."
            />
          </div>
          <Button href={shopConfig.mapsUrl} target="_blank" rel="noreferrer" variant="outline" className="!bg-milk/70 self-start md:self-auto">
            Get Directions <ExternalLink size={16} />
          </Button>
        </div>

        <ul ref={listRef} className="mt-12 grid gap-5 md:grid-cols-3">
          {/* Address Card */}
          <li className="flex flex-col justify-between rounded-3xl border border-cocoa/10 bg-milk p-7 transition-transform duration-300 hover:-translate-y-1">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-strawberry">
                <MapPin size={22} />
              </span>
              <h3 className="mt-5 text-xl font-bold">Our scoop shop</h3>
              <p className="mt-2 font-medium text-cocoa">{shopConfig.addressLine1}</p>
              <p className="mt-1 text-sm text-cocoa/70">{shopConfig.addressLine2}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-cocoa/15 bg-vanilla/60 px-3.5 py-1.5 text-xs font-semibold text-cocoa transition-colors hover:bg-vanilla"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Address Copied' : 'Copy Address'}
            </button>
          </li>

          {/* Opening Hours Card */}
          <li className="rounded-3xl border border-cocoa/10 bg-milk p-7 transition-transform duration-300 hover:-translate-y-1">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-vanilla">
              <Clock size={22} />
            </span>
            <h3 className="mt-5 text-xl font-bold">Opening hours</h3>
            <dl className="mt-3 space-y-2 text-sm">
              {shopConfig.hours.schedule.map((row) => (
                <div key={row.days} className="flex items-center justify-between gap-3">
                  <dt className="font-medium text-cocoa/70">{row.days}</dt>
                  <dd className="font-semibold text-cocoa tabular-nums">{row.time}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-cocoa/60">
              Last scoop &amp; waffle cone order 15 mins before closing.
            </p>
          </li>

          {/* Contact Card */}
          <li className="flex flex-col justify-between rounded-3xl border border-cocoa/10 bg-milk p-7 transition-transform duration-300 hover:-translate-y-1">
            <div>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-pistachio">
                <Phone size={22} />
              </span>
              <h3 className="mt-5 text-xl font-bold">Order desk &amp; queries</h3>
              <ul className="mt-3 space-y-2 text-sm text-cocoa/80">
                <li className="flex items-center gap-2">
                  <Phone size={15} />
                  <a href={`tel:${shopConfig.phone.replace(/\s+/g, '')}`} className="hover:underline">
                    {shopConfig.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={15} />
                  <a href={`mailto:${shopConfig.email}`} className="hover:underline">
                    {shopConfig.email}
                  </a>
                </li>
              </ul>
            </div>

            <a
              href={`https://wa.me/${shopConfig.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-cocoa px-4 py-2 text-xs font-bold text-milk transition-colors hover:bg-[#35241F]"
            >
              <MessageCircle size={14} /> Chat on WhatsApp
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}
