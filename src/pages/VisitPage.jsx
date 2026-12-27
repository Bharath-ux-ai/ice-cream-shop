import { MapPin, MessageCircle, Phone, ReceiptText } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import ContactSection from '../sections/ContactSection.jsx'
import { parlourHighlights } from '../data/creameryData.js'
import { shopConfig } from '../data/shopConfig.js'

export default function VisitPage({ onNavigate }) {
  return (
    <>
      <PageHero
        eyebrow="Creamery Square Parlour"
        title="Come grab a warm cone in person."
        description="Drop by for complimentary tasting flights, hand-rolled waffle cones straight off the iron, or quick pickup from our express WhatsApp counter."
        tint="from-[#E1D5FF] via-[#FFF9F4] to-[#FFE7D4]"
        onNavigate={onNavigate}
        actions={
          <>
            <Button
              href={`https://wa.me/${shopConfig.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              variant="soft"
            >
              <MessageCircle size={17} /> WhatsApp {shopConfig.phone}
            </Button>
            <Button
              href="/orders"
              variant="outline"
              className="!bg-milk/85"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/orders')
                }
              }}
            >
              <ReceiptText size={17} /> Check Saved Orders
            </Button>
          </>
        }
      />

      <ContactSection />

      {/* Parlour Highlights */}
      <section className="section-y bg-milk">
        <div className="container-x">
          <span className="eyebrow-pill mb-4">
            <MapPin size={13} /> In-Store Perks
          </span>
          <SectionHeading
            title="What awaits at 18 Pastel Lane."
            text="Whether you are dining in or grabbing cold-packed tubs for dinner, everything is packed for peak creaminess."
          />

          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {parlourHighlights.map((item) => (
              <li
                key={item.title}
                className="flex flex-col justify-between rounded-[2rem] border border-cocoa/10 bg-vanilla/45 p-6"
              >
                <div>
                  <span className="inline-block rounded-full bg-milk px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-berry">
                    {item.badge}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-black">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa/75">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-[2.25rem] border border-cocoa/10 bg-pistachio/35 p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h3 className="font-display text-2xl font-black">Prefer express pickup?</h3>
              <p className="mt-1.5 max-w-xl text-sm text-cocoa/80">
                Build your Scoop Box online or ping our order desk directly on WhatsApp ({shopConfig.phone}) and we will pack your tubs ready at the door.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href={`tel:${shopConfig.phone.replace(/\s+/g, '')}`} variant="outline" className="!bg-milk">
                <Phone size={16} /> Call Parlour
              </Button>
              <Button
                href="/menu"
                variant="primary"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/menu')
                  }
                }}
              >
                Order Online
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
