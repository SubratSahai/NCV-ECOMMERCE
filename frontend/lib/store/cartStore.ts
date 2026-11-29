import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'
import { toast } from 'sonner'

interface CartStore {
  items: CartItem[]
  coupon_code: string | null
  isOpen: boolean
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  totalItems: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon_code: null,
      isOpen: false,

      addItem: (item) => {
        const id = `${item.product_id}-${item.variant_id ?? 'default'}`
        const existing = get().items.find((i) => i.id === id)
        if (existing) {
          set((state) => ({
            items: state.items.map((i) =>
              i.id === id ? { ...i, quantity: i.quantity + item.quantity } : i
            ),
          }))
          toast.success(`${item.product_name} quantity updated`)
        } else {
          set((state) => ({
            items: [...state.items, { ...item, id }],
          }))
          toast.success(`${item.product_name} added to cart`)
        }
        set({ isOpen: true })
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
        toast.info('Item removed from cart')
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id)
          return
        }
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        }))
      },

      clearCart: () => set({ items: [], coupon_code: null }),

      applyCoupon: (code) => {
        set({ coupon_code: code })
        toast.success('Coupon applied!')
      },

      removeCoupon: () => {
        set({ coupon_code: null })
        toast.info('Coupon removed')
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'nvc-cart-storage',
    }
  )
)
