import { questionsData } from '../data/questionsData';
import type { IntakeContext, InteractionStore, Mood, MoodIntake, Question } from '../types';

const moodMap: Record<MoodIntake, Mood[]> = {
  'Verdiepend & Eerlijk': ['Verdiepend', 'Eerlijk'],
  'Luchtig & Humoristisch': ['Luchtig', 'Humor'],
  'Filosofisch & Prikkelend': ['Filosofisch'],
  'Creatief & Spel': ['Creatief'],
  'Inspirerend & Positief': ['Inspirerend', 'Positief'],
};

function scoreAndSort(pool: Question[], interactions: InteractionStore): Question[] {
  return pool
    .map((q) => {
      const interaction = interactions[q.id] ?? { likes: 0, dislikes: 0, saved: false };
      let score = 0;
      score += interaction.likes * 2;
      score -= interaction.dislikes * 1.5;
      score += Math.random() * 1.5;
      return { q, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((s) => s.q);
}

/**
 * Bouwt een gesorteerde stapel vragen voor de gekozen stemming.
 * Vragen die bij de stemming passen komen eerst, de rest volgt zodat de
 * stapel nooit leeg raakt. Eerdere waardering (likes/dislikes) weegt mee.
 */
export function buildStack(context: IntakeContext, interactions: InteractionStore): Question[] {
  const allowedMoods = new Set(moodMap[context.mood]);

  // Feestdagvragen blijven in de data, maar worden verborgen zolang er geen feestdagkeuze is.
  const pool = questionsData.filter((q) => !q.holidays?.length);
  const moodMatched = pool.filter((q) => allowedMoods.has(q.mood));
  const rest = pool.filter((q) => !allowedMoods.has(q.mood));

  return [...scoreAndSort(moodMatched, interactions), ...scoreAndSort(rest, interactions)];
}
