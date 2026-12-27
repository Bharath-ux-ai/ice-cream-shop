import { useEffect, useRef } from 'react'
import SectionHeading from '../components/SectionHeading.jsx'
import Button from '../components/Button.jsx'
import {
  gsap,
  createClipReveal,
  createParallax,
  createScrollReveal,
} from '../animations/scrollAnimations.js'

export default function StorySection({ onNavigate }) {
  const sectionRef = useRef(null)
  const imageWrapRef = useRef(null)
  const imageRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      createClipReveal(imageWrapRef.current, section)
      createParallax(imageRef.current, imageWrapRef.current, -10)
      if (contentRef.current) {
        createScrollReveal(contentRef.current.children, contentRef.current, {
          y: 28,
          stagger: 0.12,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section id="story" ref={sectionRef} className="section-y bg-milk">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div
          ref={imageWrapRef}
          className="mx-auto aspect-[3/4] w-full max-w-lg overflow-hidden rounded-[2.5rem] bg-vanilla shadow-[0_32px_64px_-34px_rgba(73,52,47,0.35)] lg:order-1"
        >
          <img
            ref={imageRef}
            src="/images/hero/story-editorial.webp"
            alt="Three scoops of strawberry, vanilla bean and pistachio ice cream in a ceramic bowl"
            className="h-[112%] w-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/images/hero/story.svg'
            }}
          />
        </div>

        <div ref={contentRef}>
          <span className="eyebrow-pill mb-5">Our Story</span>
          <SectionHeading title="Not Just Ice Cream. A Little Moment of Joy." />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cocoa/80">
            MELT &amp; MELLOW began with a simple idea: a scoop should feel like a small celebration.
            We start with real fruit, fresh cream and patient hands, then churn every batch slowly so
            each spoonful is soft, balanced and a little bit magical.
          </p>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-cocoa/80">
            No rush, no shortcuts. Just good ingredients and the kind of joy that makes you slow down.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button
              href="#flavours"
              variant="soft"
              onClick={(e) => {
                if (!document.querySelector('#flavours') && onNavigate) {
                  e.preventDefault()
                  onNavigate('/menu')
                }
              }}
            >
              Meet the flavours
            </Button>
            <Button href="#ingredients" variant="outline">
              Our Ingredients
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
