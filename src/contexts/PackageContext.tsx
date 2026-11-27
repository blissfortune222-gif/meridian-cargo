import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CargoPackage, PackageStatus } from '@/types';
import { PACKAGES } from '@/data/mockData';

interface PackageContextValue {
  packages: CargoPackage[];
  createPackage: (pkg: Omit<CargoPackage, 'id' | 'trackingNumber' | 'createdAt'>) => CargoPackage;
  updatePackage: (id: string, updates: Partial<CargoPackage>) => void;
  updateStatus: (id: string, status: PackageStatus) => void;
}

const PackageContext = createContext<PackageContextValue | null>(null);

let seq = 100;

const nextTrackingNumber = (): string =>
  `MC-${8000 + Math.floor(Math.random() * 1900)}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

export function PackageProvider({ children }: { children: ReactNode }) {
  const [packages, setPackages] = useState<CargoPackage[]>(PACKAGES);

  const createPackage = useCallback<PackageContextValue['createPackage']>((data) => {
    const pkg: CargoPackage = {
      ...data,
      id: `pkg-new-${seq}`,
      trackingNumber: nextTrackingNumber(),
      createdAt: new Date().toISOString(),
    };
    seq += 1;
    setPackages((prev) => [pkg, ...prev]);
    return pkg;
  }, []);

  const updatePackage = useCallback<PackageContextValue['updatePackage']>((id, updates) => {
    setPackages((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }, []);

  const updateStatus = useCallback<PackageContextValue['updateStatus']>((id, status) => {
    setPackages((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              events: [
                ...p.events,
                {
                  date: new Date().toISOString(),
                  location: 'Operations',
                  description: `Status updated to ${status}`,
                  status,
                },
              ],
            }
          : p,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({ packages, createPackage, updatePackage, updateStatus }),
    [packages, createPackage, updatePackage, updateStatus],
  );

  return <PackageContext.Provider value={value}>{children}</PackageContext.Provider>;
}

export function usePackages(): PackageContextValue {
  const ctx = useContext(PackageContext);
  if (!ctx) throw new Error('usePackages must be used within PackageProvider');
  return ctx;
}
