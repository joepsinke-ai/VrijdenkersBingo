import { questionsData } from '../data/questionsData';
import type { Company, CompanyIntake, IntakeContext, InteractionStore, Mood, MoodIntake, Question } from '../types';

const companyMap: Record<CompanyIntake, Company[]> = {
  'Hechte vrienden': ['Hecht', 'Vrienden', 'Allen'],
  "Met z'n tweeën": ['Hecht', 'Vrienden', 'Allen'],
  Familie: ['Vrienden', 'Allen'],
  'Nieuwe kennissen': ['Allen'],
  "Collega's": ['Vrienden', 'Allen'],
};

const moodMap: Record<MoodIntake, Mood[]> = {
  Luchtig: ['Luchtig', 'Humor', 'Creatief', 'Positief'],
  Verdiepend: ['Verdiepend', 'Eerlijk', 'Filosofisch', 'Inspirerend'],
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
 * Bouwt een gesorteerde stapel vragen voor het gekozen gezelschap en soort gesprek.
 * Gezelschap is een harde filter (privacy/comfort). Vragen die bij een gekozen
 * soort gesprek passen komen eerst (bij beide gekozen: alles door elkaar), de
 * rest volgt zodat de stapel nooit leeg raakt. Eerdere waardering weegt mee.
 */
export function buildStack(context: IntakeContext, interactions: InteractionStore): Question[] {
  const allowedCompany = new Set(companyMap[context.company]);
  const allowedMoods = new Set(context.moods.flatMap((m) => moodMap[m]));

  // Jaaroverzicht- en feestdagvragen blijven in de data, maar worden niet getoond.
  const pool = questionsData.filter(
    (q) => allowedCompany.has(q.company) && q.category !== 'Jaaroverzicht & Feestdagen' && !q.holidays?.length,
  );
  const moodMatched = pool.filter((q) => allowedMoods.has(q.mood));
  const rest = pool.filter((q) => !allowedMoods.has(q.mood));

  return [...scoreAndSort(moodMatched, interactions), ...scoreAndSort(rest, interactions)];
}
