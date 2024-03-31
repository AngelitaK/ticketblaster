import { create } from "zustand";
import { persist } from "zustand/middleware";

import { AuthStateType } from "~types/store";

const useAuthStore = create<AuthStateType>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (userData) => {
          console.debug(userData)
        set({
          user: userData,
          isAuthenticated: true,
        });
      },
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "auth-storage",
    },
  ),
);

export default useAuthStore;
