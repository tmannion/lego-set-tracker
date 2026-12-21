import { createContext, useContext, useState } from 'react';
import { DUMMY_SETS } from '@/data/dummy';
import { LegoSet, NewLegoSet } from '@/types/LegoSet';

type SetsContextType = {
  sets: LegoSet[];
  addSet: (set: NewLegoSet) => void;
};

const SetsContext = createContext<SetsContextType | null>(null);

export function SetsProvider({ children }: { children: React.ReactNode }) {
  const [sets, setSets] = useState<LegoSet[]>(DUMMY_SETS);

  const addSet = (set: NewLegoSet) => {
    setSets((prev) => [...prev, { ...set, id: Date.now().toString() }]);
  };

  return (
    <SetsContext.Provider value={{ sets, addSet }}>
      {children}
    </SetsContext.Provider>
  );
}

export function useSets(): SetsContextType {
  const context = useContext(SetsContext);
  if (!context) throw new Error('useSets must be used inside SetsProvider');
  return context;
}
