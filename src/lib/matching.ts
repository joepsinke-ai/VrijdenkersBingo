import { questionsData } from '../data/questionsData';
import type { Company, CompanyIntake, Edition, IntakeContext, InteractionStore, Mood, MoodIntake, Question } from '../types';

const companyMap: Record<CompanyIntake, Company[]> = {
  'Hechte vrienden': ['Hecht', 'Vrienden', 'Allen'],
  "Met z'n tweeën": ['Duo', 'Hecht', 'Vrienden', 'Allen'],
  Familie: ['Vrienden', 'Allen'],
  'Nieuwe kennissen': ['Allen'],
  "Collega's": ['Vrienden', 'Allen'],
  // Alleen: uitsluitend de solovragen.
  Alleen: ['Solo'],
};

const moodMap: Record<MoodIntake, Mood[]> = {
  Luchtig: ['Luchtig', 'Humor', 'Creatief', 'Positief'],
  Verdiepend: ['Verdiepend', 'Eerlijk', 'Filosofisch', 'Inspirerend'],
};

function scoreAndSort(pool: Question[], interactions: InteractionStore, duo: boolean): Question[] {
  return pool
    .map((q) => {
      const interaction = interactions[q.id] ?? { likes: 0, dislikes: 0, saved: false };
      let score = 0;
      if (duo && q.company === 'Duo') score += 2;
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
 * Met z'n tweeën krijgen de vragen over de ander of jullie samen voorrang, en
 * vallen vragen die een groep veronderstellen weg. Alleen toont uitsluitend
 * de solovragen.
 */
export function buildStack(
  context: IntakeContext,
  interactions: InteractionStore,
  edition: Edition = 'normaal',
): Question[] {
  const allowedCompany = new Set(companyMap[context.company]);
  const allowedMoods = new Set(context.moods.flatMap((m) => moodMap[m]));
  const duo = context.company === "Met z'n tweeën";

  // Elke editie heeft een eigen pool: vragen zonder editie horen bij de gewone editie.
  const inEdition = (q: Question) =>
    edition === 'feestdagen' ? q.edition === 'feestdagen' || q.edition === 'beide' : q.edition !== 'feestdagen';
  const pool = questionsData.filter((q) => inEdition(q) && allowedCompany.has(q.company) && !(duo && q.groupOnly));
  const moodMatched = pool.filter((q) => allowedMoods.has(q.mood));
  const rest = pool.filter((q) => !allowedMoods.has(q.mood));

  return [...scoreAndSort(moodMatched, interactions, duo), ...scoreAndSort(rest, interactions, duo)];
}
