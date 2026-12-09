import { createContext, useContext, useState } from 'react';

const BookingCartContext = createContext();

export const AVAILABLE_ADDONS = [
  { id: 'extra-hours', name: 'Extra 2 Hours Coverage', price: 8000 },
  { id: 'drone', name: '4K Drone Aerial Coverage', price: 15000 },
  { id: 'album', name: 'Handcrafted Linen Layflat Album', price: 12000 },
  { id: 'express', name: 'Express 48-Hour Delivery', price: 10000 },
];

export const BookingCartProvider = ({ children }) => {
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const resetCart = () => {
    setSelectedPackage(null);
    setSelectedAddons([]);
  };

  const basePrice = selectedPackage?.price || 0;
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const estimatedTotal = basePrice + addonsTotal;
  const depositPercentage = selectedPackage?.depositPercentage || 30;
  const depositAmount = Math.round((estimatedTotal * depositPercentage) / 100);

  return (
    <BookingCartContext.Provider
      value={{
        selectedPackage,
        setSelectedPackage,
        selectedAddons,
        toggleAddon,
        resetCart,
        estimatedTotal,
        depositAmount,
        depositPercentage,
      }}
    >
      {children}
    </BookingCartContext.Provider>
  );
};

export const useBookingCart = () => useContext(BookingCartContext);