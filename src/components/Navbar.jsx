import { useEffect, useState } from 'react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import Button from './Button.jsx'
import { useCart } from '../context/CartContext.jsx'
import { shopConfig } from '../data/shopConfig.js'

const links = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'Our Story', href: '/story' },
  { label: 'Catering', href: '/catering' },
  { label: 'Visit Us', href: '/visit' },
  { label: 'Orders', href: '/orders' },
]

export default function Navbar({ route = '/', onNavigate }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { totalCount, openDrawer } = useCart()

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = (e, href) => {
    setOpen(false)
    if (onNavigate) {
      e.preventDefault()
      onNavigate(href)
    }
  }

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled || route !== '/'
          ? 'border-b border-cocoa/10 bg-milk/95 shadow-[0_10px_30px_-24px_rgba(73,52,47,0.35)] backdrop-blur-sm'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="container-x flex h-[72px] items-center justify-between" aria-label="Main">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex items-center gap-2.5"
          aria-label="MELT & MELLOW home"
        >
          <span className="grid h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-cocoa/10 bg-milk shadow-sm">
            <img
              src={shopConfig.logoImage}
              alt="MELT & MELLOW logo"
              className="h-full w-full object-cover"
            />
          </span>
          <span className="font-display text-lg font-black tracking-tight sm:text-xl">
            MELT &amp; MELLOW
          </span>
        </a>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map((l) => {
            const isActive = l.href === route
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => handleLinkClick(e, l.href)}
                  className={`text-sm font-medium tracking-wide transition-colors ${
                    isActive
                      ? 'font-semibold text-berry underline decoration-berry/50 underline-offset-4'
                      : 'text-cocoa/75 hover:text-cocoa'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2.5">
          <Button
            onClick={openDrawer}
            className="!px-4 !py-2.5 !text-xs sm:!px-5 sm:!text-sm"
            aria-label="Open Scoop Box order drawer"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Scoop Box</span>
            {totalCount > 0 && (
              <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-berry px-1.5 text-[11px] font-black text-white">
                {totalCount}
              </span>
            )}
          </Button>
          <button
            type="button"
            className="rounded-full p-2.5 text-cocoa transition-colors hover:bg-milk/70 lg:hidden"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-cocoa/10 bg-milk/95 backdrop-blur-md lg:hidden">
          <ul className="container-x flex flex-col gap-1 py-4">
            {links.map((l) => {
              const isActive = l.href === route
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => handleLinkClick(e, l.href)}
                    className={`block rounded-xl px-3 py-3 text-lg font-medium transition-colors ${
                      isActive ? 'bg-strawberry/35 font-bold text-cocoa' : 'text-cocoa hover:bg-vanilla'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </header>
  )
}
