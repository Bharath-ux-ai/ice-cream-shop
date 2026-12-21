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
      {/* Full-screen still showcase framing the editorial cone imagery */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={EXPERIENCE_POSTER}
          alt="Rotating strawberry and vanilla ice cream cone surrounded by fresh strawberries"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover saturate-[1.14] contrast-[1.04] brightness-[1.02]"
        />
      </div>

      {/* Warm pastel editorial scrim for clean foreground readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-[#F2BCC7]/85 via-[#F6CFD7]/35 to-transparent lg:bg-gradient-to-r lg:from-[#EEB3C1]/90 lg:via-[#F6CFD7]/45 to-transparent"
      />

      <div className="container-x relative z-10 py-24 sm:py-32">
        <div ref={textRef} className="max-w-lg">
          <span className="eyebrow-pill mb-5 !border-berry/25 !bg-milk/90">Small-Batch Creamery</span>
          <h2 className="text-4xl font-black leading-[1.02] tracking-tight text-cocoa sm:text-5xl lg:text-6xl">
            Take a little joy home today.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-cocoa/85">
            Drop real scoops in our interactive 3D stacker, or explore all six small-batch flavours below.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button
              href="/#customizer"
              variant="soft"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/#customizer')
                }
              }}
            >
              Build Your Scoop <ArrowRight size={18} />
            </Button>
            <Button href="#flavours" variant="outline" className="!bg-milk/85">
              Order Now
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
