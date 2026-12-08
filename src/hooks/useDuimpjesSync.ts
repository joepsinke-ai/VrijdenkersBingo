import { useEffect, useRef } from 'react';
import { synchroniseerDuimpjes } from '../lib/duimpjes';
import type { Edition, IntakeContext, InteractionStore } from '../types';

/** Houdt de duimpjes van dit toestel gelijk met wat Netlify heeft. */
export function useDuimpjesSync(store: InteractionStore, context: IntakeContext | null, edition: Edition) {
  const actueel = useRef({ store, context });

  // Eerst bijwerken, daarna pas versturen (effecten lopen in volgorde).
  useEffect(() => {
    actueel.current = { store, context };
  });

  useEffect(() => {
    void synchroniseerDuimpjes(() => actueel.current.store, () => actueel.current.context, edition);
  }, [store, edition]);

  useEffect(() => {
    const opnieuw = () =>
      void synchroniseerDuimpjes(() => actueel.current.store, () => actueel.current.context, edition);
    window.addEventListener('online', opnieuw);
    return () => window.removeEventListener('online', opnieuw);
  }, [edition]);
}
