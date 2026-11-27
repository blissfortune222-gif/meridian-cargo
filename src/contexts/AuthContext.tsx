import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@/types';
import { USERS } from '@/data/mockData';

interface AuthContextValue {
  user: User | null;
  login: (email: string, role?: 'customer' | 'admin') => void;
  register: (name: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: (email, role = 'customer') => {
        const found = USERS.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        );
        setUser(
          found ?? {
            id: 'u-session',
            name: email.split('@')[0] || 'Guest User',
            email,
            country: 'United States',
            role,
            createdAt: new Date().toISOString(),
          },
        );
      },
      register: (name, email) => {
        setUser({
          id: 'u-new',
          name,
          email,
          country: 'United States',
          role: 'customer',
          createdAt: new Date().toISOString(),
        });
      },
      logout: () => setUser(null),
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
