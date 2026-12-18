import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
gsap.defaults({ force3D: true })
ScrollTrigger.config({ ignoreMobileResize: true })

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Configures Lenis smooth scrolling synchronized cleanly with GSAP ScrollTrigger.
 * Disabled automatically when prefers-reduced-motion is active.
 */
export function initSmoothScroll() {
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return { lenis: null, destroy: () => {} }
  }

  const lenis = new Lenis({
    lerp: 0.08,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.9,
  })

  const onScroll = () => ScrollTrigger.update()
  lenis.on('scroll', onScroll)

  const tick = (time) => {
    lenis.raf(time * 1000)
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  const handleAnchorClick = (event) => {
    const anchor = event.target?.closest?.('a[href^="#"]')
    if (!anchor) return
    const hash = anchor.getAttribute('href')
    if (!hash || hash === '#') return
    const target = document.querySelector(hash)
    if (!target) return

    event.preventDefault()
    lenis.scrollTo(target, {
      offset: -64,
      duration: 1.15,
    })
  }
  document.addEventListener('click', handleAnchorClick)

  return {
    lenis,
    destroy: () => {
      document.removeEventListener('click', handleAnchorClick)
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScroll)
      lenis.destroy()
    },
  }
}

/**
 * Reversible upward text/element reveal using GSAP ScrollTrigger.
 */
export function createScrollReveal(targets, trigger, options = {}) {
  if (!targets || prefersReducedMotion()) return null

  const {
    y = 28,
    duration = 0.9,
    stagger = 0.08,
    start = 'top 85%',
    ease = 'power3.out',
  } = options

  return gsap.fromTo(
    targets,
    { y, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger,
      ease,
      clearProps: 'transform',
      scrollTrigger: {
        trigger,
        start,
        toggleActions: 'play none none reverse',
      },
    }
  )
}

/**
 * Reversible image clip-path reveal.
 */
export function createClipReveal(target, trigger, options = {}) {
  if (!target || prefersReducedMotion()) return null

  const { duration = 1.05, start = 'top 82%', ease = 'power3.inOut' } = options

  return gsap.fromTo(
    target,
    { clipPath: 'inset(12% 0% 12% 0% round 2.5rem)', scale: 1.05 },
    {
      clipPath: 'inset(0% 0% 0% 0% round 2.5rem)',
      scale: 1,
      duration,
      ease,
      clearProps: 'transform',
      scrollTrigger: {
        trigger,
        start,
        toggleActions: 'play none none reverse',
      },
    }
  )
}

/**
 * Subtle continuous scrubbed parallax in both scroll directions.
 */
export function createParallax(target, trigger, yPercent = -10) {
  if (!target || prefersReducedMotion()) return null

  return gsap.fromTo(
    target,
    { yPercent: -yPercent * 0.5 },
    {
      yPercent: yPercent * 0.5,
      ease: 'none',
      scrollTrigger: {
        trigger,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.4,
      },
    }
  )
}

export { gsap, ScrollTrigger }
