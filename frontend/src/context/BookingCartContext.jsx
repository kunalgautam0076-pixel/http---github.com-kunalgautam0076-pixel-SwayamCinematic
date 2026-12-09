import { createContext, useContext } from 'react';

export const BookingCartContext = createContext(null);

export function BookingCartProvider({ children }) {
  return <BookingCartContext.Provider value={null}>{children}</BookingCartContext.Provider>;
}

export function useBookingCart() {
  return useContext(BookingCartContext);
}
