import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Product, User } from './types'

interface AccountStore {
  user: User | null
  setUser: (user: User | null) => void
}

export const useAccount = create<AccountStore>(set => ({
  user: null,
  setUser: user => set({ user })
}))

interface CartStore {
  items: CartItem[]
  add: (product: Product, quantity?: number) => void
  setQuantity: (id: number, quantity: number) => void
  remove: (id: number) => void
  clear: () => void
}

export const useCart = create<CartStore>()(persist((set, get) => ({
  items: [],
  add(product, quantity = 1) {
    const { items, setQuantity } = get()
    const previous = items.find(item => item.product.id === product.id)
    if (previous) setQuantity(product.id, previous.quantity + quantity)
    else set({ items: [...items, { product, quantity }] })
  },
  setQuantity(id, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return
    const items = get().items.map(item => item.product.id === id ? { ...item, quantity } : item)
    set({ items })
  },
  remove: id => set({ items: get().items.filter(item => item.product.id !== id) }),
  clear: () => set({ items: [] })
}), { name: 'tech-cart' }))

interface FavoritesStore {
  ids: number[]
  toggle: (id: number) => void
}

export const useFavorites = create<FavoritesStore>()(persist((set, get) => ({
  ids: [],
  toggle(id) {
    const ids = get().ids
    set({ ids: ids.includes(id) ? ids.filter(n => n !== id) : [...ids, id] })
  }
}), { name: 'tech-favorites' }))
