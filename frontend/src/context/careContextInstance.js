import { createContext, useContext } from 'react';

export const CareContext = createContext(null);

export function useCare() {
  const context = useContext(CareContext);
  if (!context) {
    throw new Error('useCare must be used within a CareProvider');
  }
  return context;
}
