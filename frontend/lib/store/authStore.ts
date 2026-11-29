import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Customer, AuthTokens } from '@/types'

interface AuthStore {
  customer: Customer | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  setAuth: (customer: Customer, tokens: AuthTokens, isAdmin?: boolean) => void
  updateCustomer: (customer: Customer) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      customer: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isAdmin: false,

      setAuth: (customer, tokens, isAdmin = false) =>
        set({
          customer,
          token: tokens.access_token,
          refreshToken: tokens.refresh_token,
          isAuthenticated: true,
          isAdmin,
        }),

      updateCustomer: (customer) => set({ customer }),

      logout: () =>
        set({
          customer: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isAdmin: false,
        }),
    }),
    {
      name: 'nvc-auth-storage',
    }
  )
)
