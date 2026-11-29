import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toast } from 'sonner'

export interface CompareItem {
  id: number
  slug: string
  name: string
  image: string | null
}

interface CompareStore {
  items: CompareItem[]
  addItem: (item: CompareItem) => void
  removeItem: (id: number) => void
  clearAll: () => void
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        const current = get().items
        if (current.some((i) => i.id === item.id)) return
        if (current.length >= 4) {
          toast.error('You can compare up to 4 products at a time')
          return
        }
        set({ items: [...current, item] })
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }))
      },

      clearAll: () => set({ items: [] }),
    }),
    {
      name: 'nvc-compare-storage',
    }
  )
)
