import { insertSet, loadSets } from '@/lib/storage';
import { LegoSet, NewLegoSet } from '@/types/LegoSet';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

type SetsContextType = {
  sets: LegoSet[];
  addSet: (set: NewLegoSet) => Promise<void>;
};

const SetsContext = createContext<SetsContextType | null>(null);

export function SetsProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [sets, setSets] = useState<LegoSet[]>([]);

  useEffect(() => {
    loadSets(db)
      .then(setSets)
      .catch((error) => Alert.alert('Could not load your sets', String(error)));
  }, [db]);

  const addSet = async (set: NewLegoSet) => {
    const saved: LegoSet = { ...set, id: Date.now().toString() };
    await insertSet(db, saved);
    setSets((prev) => [...prev, saved]);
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
