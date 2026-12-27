import { useMemo, useState } from 'react'
import { Calculator, ChevronDown, MessageCircle, PartyPopper } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import CateringSection from '../sections/CateringSection.jsx'
import { cateringFaqs } from '../data/creameryData.js'
import { shopConfig } from '../data/shopConfig.js'

export default function CateringPage({ onNavigate }) {
  const [guestCount, setGuestCount] = useState(60)
  const [openFaq, setOpenFaq] = useState(0)

  const recommendation = useMemo(() => {
    const tubsNeeded = Math.max(4, Math.ceil(guestCount / 4.5))
    const pkg =
      guestCount <= 35
        ? shopConfig.cateringPackages[0]
        : guestCount <= 90
          ? shopConfig.cateringPackages[1]
          : shopConfig.cateringPackages[2]
    const estimatedBudget =
      guestCount <= 35 ? 5500 : guestCount <= 90 ? Math.round((guestCount / 80) * 12000) : guestCount * 145
    return { tubsNeeded, pkg, estimatedBudget }
  }, [guestCount])

  const whatsappEstimateUrl = `https://wa.me/${shopConfig.whatsappNumber}?text=${encodeURIComponent(
    `Hi ${shopConfig.brandName}! Planning an event for ~${guestCount} guests. Interested in ${recommendation.pkg.name} (~${recommendation.tubsNeeded} tubs equivalent).`
  )}`

  return (
    <>
      <PageHero
        eyebrow="Events & Celebrations"
        title="Bring the pastel scoop cart to your party."
        description="Weddings, sangeets, birthdays, and office socials—complete with live hand-rolled waffle cones or dry-ice insulated 500ml tubs."
        tint="from-[#EAE0FF] via-[#FFF9F4] to-[#FFE7D4]"
        onNavigate={onNavigate}
        actions={
          <>
            <Button href="#catering-estimator" variant="soft">
              <Calculator size={17} /> Estimate Your Event
            </Button>
            <Button
              href={whatsappEstimateUrl}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="!bg-milk/85"
            >
              <MessageCircle size={17} /> Chat on WhatsApp
            </Button>
          </>
        }
      />

      {/* Interactive Event Scoop Estimator */}
      <section id="catering-estimator" className="section-y bg-milk">
        <div className="container-x">
          <div className="grid items-center gap-10 rounded-[2.5rem] border border-cocoa/10 bg-gradient-to-br from-[#FFF3DD] to-[#FFE6EE] p-7 sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="eyebrow-pill mb-4">
                <PartyPopper size={13} /> Guest Calculator
              </span>
              <h2 className="font-display text-3xl font-black sm:text-4xl">
                How many guests are celebrating?
              </h2>
              <p className="mt-2 text-sm text-cocoa/75 sm:text-base">
                Slide your guest count to preview the recommended creamery setup and party tub quantity.
              </p>

              <div className="mt-7">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>Estimated Guests</span>
                  <span className="rounded-full bg-cocoa px-3.5 py-1 text-milk tabular-nums">
                    {guestCount} Guests
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={250}
                  step={5}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  aria-label="Estimated number of guests"
                  className="mt-4 h-2.5 w-full cursor-pointer accent-berry"
                />
                <div className="mt-2 flex justify-between text-xs font-semibold text-cocoa/55">
                  <span>20 Guests</span>
                  <span>120 Guests</span>
                  <span>250 Guests</span>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-cocoa/10 bg-milk p-6 shadow-sm sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-berry">
                Recommended Setup
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-black">
                {recommendation.pkg.name}
              </h3>
              <p className="mt-1 text-sm text-cocoa/70">{recommendation.pkg.serves}</p>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-vanilla/65 p-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cocoa/60">
                    If Bulk Tubs
                  </p>
                  <p className="mt-1 font-display text-xl font-black tabular-nums">
                    ~{recommendation.tubsNeeded} × 500ml
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cocoa/60">
                    Est. Starting From
                  </p>
                  <p className="mt-1 font-display text-xl font-black tabular-nums">
                    {shopConfig.currency}
                    {recommendation.estimatedBudget.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button href="#catering" variant="soft" className="flex-1">
                  Customize Quote
                </Button>
                <Button
                  href={whatsappEstimateUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                >
                  <MessageCircle size={16} /> WhatsApp
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CateringSection />

      {/* Catering FAQs */}
      <section className="section-y bg-milk">
        <div className="container-x max-w-4xl">
          <SectionHeading
            title="Event questions, answered."
            text="Everything you need to know about live scoop carts, dry-ice hold times, and custom menus."
            align="center"
          />

          <ul className="mt-10 space-y-3.5">
            {cateringFaqs.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <li
                  key={item.q}
                  className="overflow-hidden rounded-3xl border border-cocoa/10 bg-vanilla/45"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-lg font-bold text-cocoa">{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-cocoa/10 bg-milk/70 px-6 py-4 text-sm leading-relaxed text-cocoa/80">
                      {item.a}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
