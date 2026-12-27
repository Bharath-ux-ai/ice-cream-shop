import { useState } from 'react'
import { Check, Package, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import FlavoursSection from '../sections/FlavoursSection.jsx'
import { flavours } from '../data/flavours.js'
import { partyPacks } from '../data/creameryData.js'
import { shopConfig } from '../data/shopConfig.js'
import { useCart } from '../context/CartContext.jsx'

export default function MenuPage({ onNavigate }) {
  const { addItem, openDrawer } = useCart()
  const [addedPackId, setAddedPackId] = useState('')

  const handleAddPack = (pack) => {
    addItem({
      key: pack.id,
      name: pack.name,
      subtitle: pack.itemsLabel,
      image: pack.image,
      unitPrice: pack.price,
    })
    setAddedPackId(pack.id)
    window.setTimeout(() => setAddedPackId(''), 1300)
  }

  return (
    <>
      <PageHero
        eyebrow="Fresh Daily Menu"
        title="Small-batch scoops, cones & party tubs."
        description="Every morning we churn six signature flavours in small batches. Order single cups, warm waffle cones, 500ml insulated tubs, or stack your own 3-scoop creation."
        onNavigate={onNavigate}
        actions={
          <>
            <Button href="#customizer" variant="soft">
              <Sparkles size={17} /> Build Custom Stack
            </Button>
            <Button variant="outline" onClick={openDrawer} className="!bg-milk/85">
              Open Scoop Box
            </Button>
          </>
        }
        visual={
          <div className="relative aspect-square w-64 overflow-hidden rounded-[2.25rem] border border-cocoa/10 bg-milk p-3 shadow-[0_28px_54px_-30px_rgba(73,52,47,0.35)] sm:w-72">
            <img
              src="/images/flavours/strawberry-dream.webp"
              alt="Strawberry Dream signature scoop"
              className="h-full w-full rounded-[1.75rem] object-cover"
            />
          </div>
        }
      />

      {/* Curated Value Tub Packs */}
      <section className="section-y bg-vanilla/65">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow-pill mb-4">
                <Package size={13} /> Take-Home Bundles
              </span>
              <SectionHeading
                title="Party packs with cold-pack savings."
                text="Ready-to-gift 500ml tub bundles packed in insulated sleeves with complimentary waffle crisps."
              />
            </div>
          </div>

          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {partyPacks.map((pack) => {
              const isAdded = addedPackId === pack.id
              return (
                <li
                  key={pack.id}
                  className={`flex flex-col justify-between rounded-[2rem] border border-cocoa/10 p-6 ${pack.tint}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-milk/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-cocoa">
                        {pack.badge}
                      </span>
                      <span className="rounded-full bg-berry px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                        {pack.savings}
                      </span>
                    </div>
                    <div className="mt-4 aspect-[16/10] overflow-hidden rounded-2xl bg-milk">
                      <img
                        src={pack.image}
                        alt={pack.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-black">{pack.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-cocoa/75">{pack.description}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-cocoa/10 pt-4">
                    <span className="font-display text-2xl font-black tabular-nums">
                      {shopConfig.currency}
                      {pack.price}
                    </span>
                    <Button
                      variant={isAdded ? 'soft' : 'primary'}
                      onClick={() => handleAddPack(pack)}
                      className="!px-4 !py-2.5 !text-xs"
                    >
                      {isAdded ? (
                        <>
                          <Check size={15} /> Added
                        </>
                      ) : (
                        <>
                          <Plus size={15} /> Add Pack
                        </>
                      )}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <FlavoursSection />

      {/* Serving Formats & Allergen Matrix */}
      <section className="section-y bg-vanilla">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <span className="eyebrow-pill mb-4">
                <ShieldCheck size={13} /> Serving &amp; Allergen Guide
              </span>
              <SectionHeading
                title="100% eggless, honestly labelled."
                text="Choose your format at checkout. All fruit and vanilla scoops are nut-free and prepared with dedicated scoopers."
              />

              <ul className="mt-8 space-y-3">
                {shopConfig.formats.map((format) => (
                  <li
                    key={format.id}
                    className="flex items-center justify-between rounded-2xl border border-cocoa/10 bg-milk px-5 py-4"
                  >
                    <div>
                      <p className="font-display text-lg font-bold">{format.label}</p>
                      <p className="text-xs text-cocoa/65">{format.note}</p>
                    </div>
                    <span className="rounded-full bg-vanilla px-3.5 py-1 text-xs font-bold text-cocoa tabular-nums">
                      {format.priceDelta === 0
                        ? 'Base Price'
                        : `+${shopConfig.currency}${format.priceDelta}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-cocoa/10 bg-milk p-6 sm:p-8">
              <h3 className="font-display text-2xl font-black">Flavour Allergen Sheet</h3>
              <p className="mt-1 text-sm text-cocoa/70">
                Every batch is vegetarian and free from synthetic dyes or artificial essence.
              </p>
              <div className="mt-5 divide-y divide-cocoa/10">
                {flavours.map((flavour) => (
                  <div
                    key={flavour.id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-cocoa/20"
                        style={{ backgroundColor: flavour.swatch }}
                      />
                      <span className="font-semibold text-cocoa">{flavour.name}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-pistachio/45 px-2.5 py-0.5 font-semibold text-cocoa">
                        Eggless
                      </span>
                      <span className="text-cocoa/70">{flavour.allergens}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
