import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'melt-and-mellow-scoop-box'
const FAVOURITES_KEY = 'melt-and-mellow-fav-flavours'

function loadStoredJson(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const fromLocal = window.localStorage.getItem(key)
    if (fromLocal) return JSON.parse(fromLocal)
    const fromSession = window.sessionStorage.getItem(key)
    if (fromSession) return JSON.parse(fromSession)
    return fallback
  } catch {
    return fallback
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => loadStoredJson(STORAGE_KEY, []))
  const [favourites, setFavourites] = useState(() => loadStoredJson(FAVOURITES_KEY, []))
  const [isOpen, setIsOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState(null)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [items])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites))
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [favourites])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const addItem = useCallback((newItem) => {
    setItems((prev) => {
      const key = newItem.key
      const idx = prev.findIndex((i) => i.key === key)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + (newItem.qty || 1) }
        return next
      }
      return [...prev, { ...newItem, qty: newItem.qty || 1 }]
    })

    setLastAdded({ name: newItem.name, time: Date.now() })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setLastAdded(null), 2600)
  }, [])

  const updateQty = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    )
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const toggleFavourite = useCallback((flavourId) => {
    setFavourites((prev) =>
      prev.includes(flavourId) ? prev.filter((id) => id !== flavourId) : [...prev, flavourId]
    )
  }, [])

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0), [items])

  const value = useMemo(
    () => ({
      items,
      favourites,
      totalCount,
      subtotal,
      isOpen,
      lastAdded,
      openDrawer: () => setIsOpen(true),
      closeDrawer: () => setIsOpen(false),
      addItem,
      updateQty,
      removeItem,
      clearCart,
      toggleFavourite,
    }),
    [
      addItem,
      clearCart,
      favourites,
      isOpen,
      items,
      lastAdded,
      removeItem,
      subtotal,
      toggleFavourite,
      totalCount,
      updateQty,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}
