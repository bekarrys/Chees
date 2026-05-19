import { create } from "zustand";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../firebase/config";
import { logout as firebaseLogout } from "../firebase/auth";

interface AuthState {
  user: User | null;
  loading: boolean;
  init: () => () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  init: () => {
    const unsub = onAuthStateChanged(auth, (user) => {
      set({ user, loading: false });
    });
    return unsub;
  },

  logout: async () => {
    await firebaseLogout();
    set({ user: null });
  },
}));
