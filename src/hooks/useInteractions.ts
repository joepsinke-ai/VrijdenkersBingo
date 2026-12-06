import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { InteractionStore, Rating } from '../types';

const STORAGE_KEY = 'vrijdenkers.interactions.v2';
// Oudere versie bewaarde duimpjes als tellers die bij het swipen werden opgehoogd; dat was geen
// bewuste feedback. Alleen de bewaarde vragen nemen we daaruit mee.
const LEGACY_KEY = 'vrijdenkers.interactions.v1';

function readLegacySaved(): InteractionStore {
  try {
    const raw = window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return {};
    const legacy = JSON.parse(raw) as Record<string, { saved?: boolean }>;
    const store: InteractionStore = {};
    for (const [id, value] of Object.entries(legacy)) {
      if (value?.saved) store[Number(id)] = { rating: null, saved: true };
    }
    return store;
  } catch {
    return {};
  }
}

const initialStore = readLegacySaved();

function getOrDefault(store: InteractionStore, id: number) {
  return store[id] ?? { rating: null, saved: false };
}

export function useInteractions() {
  const [store, setStore] = useLocalStorage<InteractionStore>(STORAGE_KEY, initialStore);

  // Nogmaals op hetzelfde duimpje tikken haalt de beoordeling weer weg.
  const rate = useCallback(
    (id: number, rating: Rating) => {
      setStore((prev) => {
        const current = getOrDefault(prev, id);
        const next =
          current.rating === rating
            ? { ...current, rating: null, ratedAt: undefined }
            : { ...current, rating, ratedAt: new Date().toISOString() };
        return { ...prev, [id]: next };
      });
    },
    [setStore],
  );

  const ratingOf = useCallback((id: number): Rating | null => store[id]?.rating ?? null, [store]);

  const toggleSave = useCallback(
    (id: number) => {
      setStore((prev) => ({
        ...prev,
        [id]: { ...getOrDefault(prev, id), saved: !getOrDefault(prev, id).saved },
      }));
    },
    [setStore],
  );

  const isSaved = useCallback((id: number) => Boolean(store[id]?.saved), [store]);

  const savedIds = Object.entries(store)
    .filter(([, v]) => v.saved)
    .map(([id]) => Number(id));

  return { store, rate, ratingOf, toggleSave, isSaved, savedIds };
}
