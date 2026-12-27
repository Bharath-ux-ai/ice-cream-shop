import { useState } from 'react'
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin, Check, MessageCircle } from 'lucide-react'
import { shopConfig } from '../data/shopConfig.js'
import { subscribeNewsletter } from '../utils/orderService.js'

const nav = [
  { label: 'Home', href: '/' },
  { label: 'Scoop Menu & Lab', href: '/menu' },
  { label: 'Our Story & Craft', href: '/story' },
  { label: 'Events & Catering', href: '/catering' },
  { label: 'Visit Us', href: '/visit' },
  { label: 'My Orders', href: '/orders' },
]

const social = [
  { label: 'Instagram', href: '#', Icon: Instagram },
  { label: 'Facebook', href: '#', Icon: Facebook },
  { label: 'Twitter', href: '#', Icon: Twitter },
]

export default function Footer({ onNavigate }) {
  const [clubEmail, setClubEmail] = useState('')
  const [joining, setJoining] = useState(false)
  const [joined, setJoined] = useState(false)

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!clubEmail.trim() || joining) return
    setJoining(true)
    try {
      await subscribeNewsletter(clubEmail.trim())
      setJoined(true)
      setClubEmail('')
    } finally {
      setJoining(false)
    }
  }

  return (
    <footer className="bg-cocoa text-vanilla">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.25fr_0.9fr_1fr_1.15fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-vanilla/25 bg-milk shadow-sm">
              <img
                src={shopConfig.logoImage}
                alt="MELT & MELLOW logo"
                className="h-full w-full object-cover"
              />
            </span>
            <p className="font-display text-3xl font-black tracking-tight">{shopConfig.brandName}</p>
          </div>
          <p className="mt-3 max-w-xs text-vanilla/75">{shopConfig.tagline}</p>
          <ul className="mt-6 flex gap-3">
            {social.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full bg-vanilla/10 transition-colors hover:bg-strawberry hover:text-cocoa"
                >
                  <Icon size={20} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-lg font-semibold">Pages</h3>
          <ul className="mt-4 space-y-2.5 text-vanilla/80">
            {nav.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault()
                      onNavigate(l.href)
                    }
                  }}
                  className="transition-colors hover:text-strawberry"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-lg font-semibold">Visit &amp; Order</h3>
          <ul className="mt-4 space-y-3 text-sm text-vanilla/80">
            <li className="flex items-center gap-3">
              <Mail size={17} className="shrink-0" /> {shopConfig.email}
            </li>
            <li className="flex items-center gap-3">
              <Phone size={17} className="shrink-0" /> {shopConfig.phone}
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle size={17} className="shrink-0" />
              <a
                href={`https://wa.me/${shopConfig.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-vanilla/35 underline-offset-4 hover:text-strawberry"
              >
                WhatsApp Order Desk
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={17} className="mt-0.5 shrink-0" /> {shopConfig.addressLine1}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-lg font-semibold">Join the Scoop Club</h3>
          <p className="mt-3 text-sm leading-relaxed text-vanilla/75">
            First taste of seasonal batches, weekend waffle-cone drops, and birthday treats.
          </p>
          {joined ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-pistachio px-4 py-3 text-xs font-bold text-cocoa">
              <Check size={16} /> You’re on the Scoop Club list!
            </div>
          ) : (
            <form onSubmit={handleJoin} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={clubEmail}
                onChange={(e) => setClubEmail(e.target.value)}
                placeholder="you@email.com"
                aria-label="Email for Scoop Club"
                className="min-w-0 flex-1 rounded-full bg-vanilla/10 px-4 py-2.5 text-sm text-vanilla placeholder:text-vanilla/45"
              />
              <button
                type="submit"
                className="rounded-full bg-strawberry px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-cocoa transition-colors hover:bg-[#f2b3be]"
              >
                Join
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-vanilla/15 py-6 text-center text-sm text-vanilla/60">
        © {new Date().getFullYear()} {shopConfig.brandName}. Small-Batch Creamery.
      </div>
    </footer>
  )
}
