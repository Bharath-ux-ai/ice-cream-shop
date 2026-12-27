import { ArrowRight, Clock, HeartHandshake } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import StorySection from '../sections/StorySection.jsx'
import IngredientsSection from '../sections/IngredientsSection.jsx'
import { craftTimeline } from '../data/creameryData.js'
import { shopConfig } from '../data/shopConfig.js'

export default function StoryPage({ onNavigate }) {
  return (
    <>
      <PageHero
        eyebrow="Our Craft & Story"
        title="Slow-churned mornings. Zero shortcuts."
        description="MELT & MELLOW started as a neighbourhood creamery built around real fruit, unhurried churning, and pastel warmth you can taste in every scoop."
        tint="from-[#FFE5EC] via-[#FFF9F4] to-[#E6F4D8]"
        onNavigate={onNavigate}
        actions={
          <>
            <Button
              href="/menu"
              variant="soft"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/menu')
                }
              }}
            >
              Explore the Menu <ArrowRight size={17} />
            </Button>
            <Button
              href="/visit"
              variant="outline"
              className="!bg-milk/85"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/visit')
                }
              }}
            >
              Visit Our Parlour
            </Button>
          </>
        }
        visual={
          <div className="aspect-[4/5] w-64 overflow-hidden rounded-[2.25rem] border border-cocoa/10 bg-milk shadow-[0_28px_54px_-30px_rgba(73,52,47,0.35)] sm:w-72">
            <img
              src="/images/hero/story-editorial.webp"
              alt="Three artisan ice cream scoops in a ceramic bowl"
              className="h-full w-full object-cover"
            />
          </div>
        }
      />

      <StorySection onNavigate={onNavigate} />

      {/* Morning-to-Scoop Craft Timeline */}
      <section className="section-y bg-lavender/45">
        <div className="container-x">
          <span className="eyebrow-pill mb-4">
            <Clock size={13} /> Daily Kitchen Rhythm
          </span>
          <SectionHeading
            title="How every batch comes to life."
            text="From sunrise farm milk to hand-rolled waffle cones at 11:00 AM, nothing leaves our freezer overnight."
          />

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {craftTimeline.map((step) => (
              <li
                key={step.phase}
                className={`flex flex-col justify-between rounded-[2rem] border border-cocoa/10 p-6 ${step.tint}`}
              >
                <div>
                  <span className="inline-block rounded-full bg-milk/90 px-3 py-1 text-xs font-black tracking-wide text-berry tabular-nums">
                    {step.time}
                  </span>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-cocoa/60">
                    {step.phase}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-black leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-cocoa/80">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <IngredientsSection />

      {/* Promises & CTA */}
      <section className="section-y bg-milk">
        <div className="container-x">
          <div className="rounded-[2.5rem] border border-cocoa/10 bg-strawberry/30 p-8 sm:p-12">
            <span className="eyebrow-pill mb-4">
              <HeartHandshake size={13} /> Our Kitchen Standard
            </span>
            <h2 className="max-w-2xl font-display text-3xl font-black sm:text-4xl">
              Pure dairy, real berries, and 100% eggless recipes for every celebration.
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {shopConfig.promises.map((promise) => (
                <li key={promise.title} className="rounded-2xl border border-cocoa/10 bg-milk p-5">
                  <p className="font-display text-lg font-bold">{promise.title}</p>
                  <p className="mt-1.5 text-sm text-cocoa/75">{promise.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
