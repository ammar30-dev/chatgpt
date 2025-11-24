import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      theme: 'light', //  add theme state here

      // set user + token after login/signup
      setCredentials: (data) =>
        set({
          user: data.user,
          token: data.token,
        }),

      // clear on logout
      logout: () =>
        set({
          user: null,
          token: null,
        }),

      //  theme functions
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),
    }),
    {
      name: 'auth-storage',
      getStorage: () => sessionStorage,
    }
  )
);
