import { deleteSetRow, insertSet, loadSets, updateSetRow } from '@/lib/storage';
import { LegoSet, NewLegoSet } from '@/types/LegoSet';
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

type SetsContextType = {
  sets: LegoSet[];
  addSet: (set: NewLegoSet) => Promise<void>;
  updateSet: (id: string, set: NewLegoSet) => Promise<void>;
  deleteSet: (id: string) => Promise<void>;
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

  const updateSet = async (id: string, set: NewLegoSet) => {
    const saved: LegoSet = { ...set, id };
    await updateSetRow(db, saved);
    setSets((prev) => prev.map((s) => (s.id === id ? saved : s)));
  };

  const deleteSet = async (id: string) => {
    await deleteSetRow(db, id);
    setSets((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <SetsContext.Provider value={{ sets, addSet, updateSet, deleteSet }}>
      {children}
    </SetsContext.Provider>
  );
}

export function useSets(): SetsContextType {
  const context = useContext(SetsContext);
  if (!context) throw new Error('useSets must be used inside SetsProvider');
  return context;
}
