import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { AuthUser } from '../types/api'

interface AuthStore {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  hasHydrated: boolean
  login: (token: string, user: AuthUser) => void
  setUser: (user: AuthUser) => void
  setHydrated: (value: boolean) => void
  logout: () => void
}

// ⚠️ Security: store initializes as unauthenticated. No seeded admin.
// Real /login + /me endpoints required in production (Sprint 2).
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      hasHydrated: false,

      login: (token, user) => set({ token, user, isAuthenticated: true }),
      setUser: (user) => set({ user, isAuthenticated: true }),
      setHydrated: (value) => set({ hasHydrated: value }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'minisoc-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    }
  )
)
