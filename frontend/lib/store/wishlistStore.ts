import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WishlistItem } from '@/types'
import { toast } from 'sonner'

interface WishlistStore {
  items: WishlistItem[]
  addItem: (item: Omit<WishlistItem, 'added_at'>) => void
  removeItem: (product_id: number) => void
  isWishlisted: (product_id: number) => boolean
  toggleWishlist: (item: Omit<WishlistItem, 'added_at'>) => void
  clearWishlist: () => void
  count: () => number
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const exists = get().items.some((i) => String(i.product_id) === String(item.product_id))
        if (!exists) {
          set((state) => ({
            items: [
              ...state.items,
              { ...item, added_at: new Date().toISOString() },
            ],
          }))
          toast.success('Added to wishlist')
        }
      },

      removeItem: (product_id) => {
        set((state) => ({
          items: state.items.filter((i) => String(i.product_id) !== String(product_id)),
        }))
        toast.info('Removed from wishlist')
      },

      isWishlisted: (product_id) => {
        return get().items.some((i) => String(i.product_id) === String(product_id))
      },

      toggleWishlist: (item) => {
        const isWished = get().isWishlisted(item.product_id)
        if (isWished) {
          get().removeItem(item.product_id)
        } else {
          get().addItem(item)
        }
      },

      clearWishlist: () => set({ items: [] }),

      count: () => get().items.length,
    }),
    {
      name: 'nvc-wishlist-storage',
    }
  )
)
