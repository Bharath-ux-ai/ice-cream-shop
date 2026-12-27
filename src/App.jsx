import { Component, useCallback, useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Preloader from './components/Preloader.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import OrderDrawer from './components/OrderDrawer.jsx'
import FloatingCartBar from './components/FloatingCartBar.jsx'
import { CartProvider } from './context/CartContext.jsx'
import HeroSection from './sections/HeroSection.jsx'
import StorySection from './sections/StorySection.jsx'
import IngredientsSection from './sections/IngredientsSection.jsx'
import FlavoursSection from './sections/FlavoursSection.jsx'
import ExperienceSection from './sections/ExperienceSection.jsx'
import CateringSection from './sections/CateringSection.jsx'
import ContactSection from './sections/ContactSection.jsx'
import MenuPage from './pages/MenuPage.jsx'
import StoryPage from './pages/StoryPage.jsx'
import CateringPage from './pages/CateringPage.jsx'
import VisitPage from './pages/VisitPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import { ScrollTrigger, initSmoothScroll } from './animations/scrollAnimations.js'

class PageErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section-y flex min-h-[60svh] flex-col items-center justify-center bg-milk px-6 text-center">
          <h1 className="text-3xl font-black text-cocoa">Something melted unexpectedly.</h1>
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="mt-6 rounded-full bg-cocoa px-7 py-3 text-sm font-semibold text-milk"
          >
            Reload Experience
          </button>
        </section>
      )
    }
    return this.props.children
  }
}

const VALID_ROUTES = new Set(['/', '/menu', '/story', '/catering', '/visit', '/orders'])

const ROUTE_TITLES = {
  '/': 'MELT & MELLOW | Happiness, One Scoop at a Time',
  '/menu': 'Menu & Scoop Lab | MELT & MELLOW',
  '/story': 'Our Story & Craft | MELT & MELLOW',
  '/catering': 'Events & Catering | MELT & MELLOW',
  '/visit': 'Visit Our Parlour | MELT & MELLOW',
  '/orders': 'Saved Orders & Receipts | MELT & MELLOW',
}

function normalizePath(rawPath = '/') {
  const clean = String(rawPath).split('?')[0].replace(/\/+$/, '').toLowerCase() || '/'
  return VALID_ROUTES.has(clean) ? clean : '/'
}

export default function App() {
  const [route, setRoute] = useState(() => {
    if (typeof window === 'undefined') return '/'
    return normalizePath(window.location.pathname)
  })
  const [heroReady, setHeroReady] = useState(() => {
    if (typeof window === 'undefined') return false
    return normalizePath(window.location.pathname) !== '/'
  })
  const [heroProgress, setHeroProgress] = useState(() => {
    if (typeof window === 'undefined') return 0
    return normalizePath(window.location.pathname) !== '/' ? 1 : 0
  })
  const preloaderDoneRef = useRef(false)
  const lenisRef = useRef(null)
  const pendingHashRef = useRef('')

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = ROUTE_TITLES[route] || ROUTE_TITLES['/']
    }
  }, [route])

  useEffect(() => {
    const { lenis, destroy } = initSmoothScroll()
    lenisRef.current = lenis

    let cancelled = false
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          requestAnimationFrame(() => ScrollTrigger.refresh())
        }
      })
    }

    const handlePopState = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
      setRoute(normalizePath(window.location.pathname))
      pendingHashRef.current = window.location.hash || ''
    }
    window.addEventListener('popstate', handlePopState)

    return () => {
      cancelled = true
      window.removeEventListener('popstate', handlePopState)
      lenisRef.current = null
      destroy()
    }
  }, [])

  // Handle scroll positioning & ScrollTrigger refresh after route transitions
  useEffect(() => {
    const hash = pendingHashRef.current
    pendingHashRef.current = ''

    const raf1 = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      if (hash) {
        const target = document.querySelector(hash)
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -64, duration: 0.9 })
          } else {
            target.scrollIntoView()
          }
          return
        }
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    })

    return () => cancelAnimationFrame(raf1)
  }, [route])

  const navigate = useCallback(
    (to) => {
      if (!to || typeof window === 'undefined') return

      let nextPath = '/'
      let nextHash = ''

      if (to.startsWith('#')) {
        nextPath = route
        nextHash = to
      } else {
        const hashIdx = to.indexOf('#')
        const rawPath = hashIdx >= 0 ? to.slice(0, hashIdx) : to
        nextHash = hashIdx >= 0 ? to.slice(hashIdx) : ''
        nextPath = normalizePath(rawPath || '/')
      }

      const nextUrl = nextHash ? `${nextPath}${nextHash}` : nextPath

      if (nextPath !== route) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true })
        } else {
          window.scrollTo(0, 0)
        }
        pendingHashRef.current = nextHash
        window.history.pushState({}, '', nextUrl)
        setRoute(nextPath)
        return
      }

      if (nextHash) {
        const target = document.querySelector(nextHash)
        if (target) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: -64, duration: 1.0 })
          } else {
            target.scrollIntoView({ behavior: 'smooth' })
          }
          return
        }
      }

      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 0.9 })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [route]
  )

  const handleFirstFrame = useCallback(() => {
    setHeroReady(true)
  }, [])

  const handleHeroProgress = useCallback((ratio) => {
    if (!preloaderDoneRef.current) {
      setHeroProgress(ratio)
    }
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    preloaderDoneRef.current = true
  }, [])

  const renderPage = () => {
    switch (route) {
      case '/menu':
        return <MenuPage onNavigate={navigate} />
      case '/story':
        return <StoryPage onNavigate={navigate} />
      case '/catering':
        return <CateringPage onNavigate={navigate} />
      case '/visit':
        return <VisitPage onNavigate={navigate} />
      case '/orders':
        return <OrdersPage onNavigate={navigate} />
      case '/':
      default:
        return (
          <>
            <HeroSection
              onFirstFrame={handleFirstFrame}
              onProgress={handleHeroProgress}
            />
            <StorySection onNavigate={navigate} />
            <IngredientsSection />
            <FlavoursSection />
            <ExperienceSection onNavigate={navigate} />
            <CateringSection />
            <ContactSection />
          </>
        )
    }
  }

  return (
    <CartProvider>
      <Preloader
        isReady={heroReady}
        frameProgress={heroProgress}
        onComplete={handlePreloaderComplete}
      />
      <ScrollProgress key={route} />
      <Navbar route={route} onNavigate={navigate} />
      <OrderDrawer onNavigate={navigate} />
      <FloatingCartBar />
      <main>
        <PageErrorBoundary key={route}>
          {renderPage()}
        </PageErrorBoundary>
      </main>
      <Footer onNavigate={navigate} />
    </CartProvider>
  )
}
