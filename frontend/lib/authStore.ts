'use client';

import { create } from 'zustand';

interface User {
  userId: string;
  email: string;
  token: string;
  firstName?: string;
  lastName?: string;
}

interface AuthStore {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  setUser: (user: User | null) => {
    set({ user });
    if (user) {
      localStorage.setItem('token', user.token);
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  logout: () => {
    set({ user: null });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  isAuthenticated: () => !!get().user,
}));

// Initialize from localStorage
if (typeof window !== 'undefined') {
  const savedUser = localStorage.getItem('user');
  if (savedUser) {
    try {
      useAuthStore.setState({ user: JSON.parse(savedUser) });
    } catch (e) {
      console.error('Failed to parse saved user:', e);
    }
  }
}
