import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import Button from '../components/Button.jsx'
import { gsap, createScrollReveal } from '../animations/scrollAnimations.js'

const EXPERIENCE_POSTER = '/images/hero/hero-poster.webp'

export default function ExperienceSection({ onNavigate }) {
  const sectionRef = useRef(null)
  const textRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      if (textRef.current) {
        createScrollReveal(textRef.current.children, section, {
          y: 28,
          stagger: 0.1,
        })
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative flex min-h-[85svh] w-full items-center overflow-hidden bg-[#E7BCB9]"
    >
      {/* Full-screen still showcase linking into Chapter II */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={EXPERIENCE_POSTER}
          alt="Rotating strawberry and vanilla ice cream cone surrounded by fresh strawberries"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Warm pastel editorial scrim for clean foreground readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#E8BDBA]/85 via-[#E8BDBA]/40 to-transparent lg:bg-gradient-to-r lg:from-[#DFB2AF]/90 lg:via-[#E8BDBA]/45 lg:to-transparent"
      />

      <div className="container-x relative z-10 py-24 sm:py-32">
        <div ref={textRef} className="max-w-lg">
          <span className="eyebrow-pill mb-5 !bg-milk/80">Next Chapter · Video 01</span>
          <h2 className="text-4xl font-black leading-[1.02] tracking-tight text-cocoa sm:text-5xl lg:text-6xl">
            Take a little joy home today.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cocoa/85">
            Step into our second full-screen reel to spin the strawberry-vanilla cone in 360°, or pick your scoop below.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button
              href="/the-swirl"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/the-swirl')
                }
              }}
            >
              Watch Chapter II <ArrowRight size={18} />
            </Button>
            <Button href="#flavours" variant="outline" className="!bg-milk/70">
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
