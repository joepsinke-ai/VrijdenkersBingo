import type { Category, Edition, Mood, Question } from '../types';

export const tileColor: Record<Category, string> = {
  'Weekend & Reflectie': 'bg-tile-mint',
  'Jaaroverzicht & Feestdagen': 'bg-tile-butter',
  'Nieuw Jaar & Toekomst': 'bg-tile-peach',
  'Filosofie & Verdieping': 'bg-tile-lilac',
  'Luchtig & Kroegpraat': 'bg-tile-sky',
  'Buiten jezelf': 'bg-tile-butter',
};

// In de Feestdagen-editie kleurt de stemming de tegel, zodat de gemengde stapel kleurrijk blijft.
const festiveMoodTile: Record<Mood, string> = {
  Luchtig: 'bg-tile-butter',
  Humor: 'bg-tile-peach',
  Creatief: 'bg-tile-lavender',
  Positief: 'bg-tile-mint',
  Verdiepend: 'bg-tile-sky',
  Eerlijk: 'bg-tile-rose',
  Filosofisch: 'bg-tile-lilac',
  Inspirerend: 'bg-tile-mint',
};

export function questionTileColor(question: Question, edition: Edition): string {
  return edition === 'feestdagen' ? festiveMoodTile[question.mood] : tileColor[question.category];
}
