import { createContext, useContext } from 'react';
import type { Edition } from '../types';

/** De Feestdagen-editie is open van 1 december t/m 10 januari, elk jaar. */
export function isFeestdagenOpen(now: Date = new Date()): boolean {
  const month = now.getMonth();
  return month === 11 || (month === 0 && now.getDate() <= 10);
}

/** Met ?preview in de url is de Feestdagen-editie ook buiten de periode te bekijken. */
export function previewRequested(): boolean {
  return new URLSearchParams(window.location.search).has('preview');
}

export function feestdagenAvailable(): boolean {
  return isFeestdagenOpen() || previewRequested();
}

/** De editie volgt uit het pad: /feestdagen is de Feestdagen-editie. */
export function editionFromPath(): Edition {
  return window.location.pathname.replace(/\/+$/, '') === '/feestdagen' ? 'feestdagen' : 'normaal';
}

export const EditionContext = createContext<Edition>('normaal');

export function useEdition(): Edition {
  return useContext(EditionContext);
}
