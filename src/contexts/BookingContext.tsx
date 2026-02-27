import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Service, Barber } from '../types/database';

type Slot = { start: Date; end: Date };

type BookingState = {
  service: Service | null;
  barber: Barber | null;
  slot: Slot | null;
};

type BookingContextValue = BookingState & {
  setService: (s: Service | null) => void;
  setBarber: (b: Barber | null) => void;
  setSlot: (s: Slot | null) => void;
  reset: () => void;
};

const defaultState: BookingState = { service: null, barber: null, slot: null };
const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [service, setService] = useState<Service | null>(null);
  const [barber, setBarber] = useState<Barber | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);

  const reset = useCallback(() => {
    setService(null);
    setBarber(null);
    setSlot(null);
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({ service, barber, slot, setService, setBarber, setSlot, reset }),
    [service, barber, slot, reset]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
