import { useEffect, useRef } from 'react'
import SectionHeading from '../components/SectionHeading.jsx'
import { gsap, createScrollReveal } from '../animations/scrollAnimations.js'

const ingredients = [
  {
    name: 'Strawberry',
    origin: 'Sun-Ripened Harvest',
    text: 'Picked ripe for natural sweetness.',
    image: '/images/ingredients/strawberry.webp',
    fallback: '/images/ingredients/strawberry.svg',
    tint: 'bg-strawberry/35',
  },
  {
    name: 'Vanilla',
    origin: 'Whole Pod Infusion',
    text: 'Real vanilla bean, warm and fragrant.',
    image: '/images/ingredients/vanilla.webp',
    fallback: '/images/ingredients/vanilla.svg',
    tint: 'bg-vanilla',
  },
  {
    name: 'Pistachio',
    origin: 'Stone-Roasted Kernels',
    text: 'Slow-roasted for a rich, nutty bite.',
    image: '/images/ingredients/pistachio.webp',
    fallback: '/images/ingredients/pistachio.svg',
    tint: 'bg-pistachio/45',
  },
  {
    name: 'Chocolate',
    origin: 'Single-Origin Cocoa',
    text: 'Deep cocoa with a velvety melt.',
    image: '/images/ingredients/chocolate.webp',
    fallback: '/images/ingredients/chocolate.svg',
    tint: 'bg-lavender/50',
  },
  {
    name: 'Fresh cream',
    origin: 'Morning Dairy Base',
    text: 'The silky base behind every scoop.',
    image: '/images/ingredients/cream.webp',
    fallback: '/images/ingredients/cream.svg',
    tint: 'bg-vanilla',
  },
]

export default function IngredientsSection() {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      createScrollReveal(headingRef.current, section, { y: 24 })
      if (gridRef.current) {
        createScrollReveal(gridRef.current.children, gridRef.current, {
          y: 34,
          stagger: 0.09,
          duration: 0.8,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="ingredients" ref={sectionRef} className="section-y bg-vanilla">
      <div className="container-x">
        <div ref={headingRef}>
          <span className="eyebrow-pill mb-5">Pure Craft</span>
          <SectionHeading
            title="Simple things, done beautifully."
            text="Five ingredients sit at the heart of everything we make."
          />
        </div>

        <ul ref={gridRef} className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-5">
          {ingredients.map((item) => (
            <li
              key={item.name}
              className="group overflow-hidden rounded-[1.75rem] border border-cocoa/10 bg-milk transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(73,52,47,0.3)]"
            >
              <div className={`aspect-square overflow-hidden ${item.tint}`}>
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = item.fallback
                  }}
                />
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cocoa/50">
                  {item.origin}
                </p>
                <h3 className="mt-1 text-xl font-bold">{item.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa/75">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
