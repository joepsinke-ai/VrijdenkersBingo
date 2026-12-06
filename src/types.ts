export type Mood =
  | 'Verdiepend'
  | 'Eerlijk'
  | 'Luchtig'
  | 'Humor'
  | 'Filosofisch'
  | 'Inspirerend'
  | 'Positief'
  | 'Creatief';

/**
 * 'Duo': vragen over de ander of over jullie samen, alleen voor "Met z'n tweeën".
 * 'Solo': vragen voor als je alleen bent, alleen voor "Alleen".
 */
export type Company = 'Hecht' | 'Vrienden' | 'Allen' | 'Duo' | 'Solo';

export type Category =
  | 'Weekend & Reflectie'
  | 'Jaaroverzicht & Feestdagen'
  | 'Nieuw Jaar & Toekomst'
  | 'Filosofie & Verdieping'
  | 'Luchtig & Kroegpraat'
  | 'Buiten jezelf';

/** Welke editie van de app een vraag laat zien. */
export type Edition = 'normaal' | 'feestdagen';

export interface Question {
  id: number;
  text: string;
  category: Category;
  mood: Mood;
  company: Company;
  /** Alleen tonen bij deze feestdag(en). Leeg = altijd bruikbaar. */
  holidays?: HolidayIntake[];
  /** Gaat uit van een groep (meer dan twee mensen); niet tonen bij "Met z'n tweeën". */
  groupOnly?: boolean;
  /** Leeg = alleen de gewone editie. 'feestdagen' = alleen de Feestdagen-editie, 'beide' = in allebei. */
  edition?: 'feestdagen' | 'beide';
}

export type CompanyIntake =
  | 'Hechte vrienden'
  | 'Nieuwe kennissen'
  | 'Familie'
  | "Met z'n tweeën"
  | "Collega's"
  | 'Alleen';

export type MoodIntake = 'Luchtig' | 'Verdiepend';

export type HolidayIntake =
  | 'Kerst'
  | 'Oud & Nieuw'
  | 'Pasen'
  | 'Suikerfeest'
  | 'Offerfeest'
  | 'Sinterklaas'
  | 'Koningsdag'
  | 'Diwali'
  | 'Chinees Nieuwjaar'
  | 'Verjaardag'
  | 'Jubileum'
  | 'Anders';

export interface IntakeContext {
  company: CompanyIntake;
  moods: MoodIntake[];
}

/** Bewust gegeven feedback op een vraag: duim omhoog of omlaag. */
export type Rating = 'up' | 'down';

export interface Interaction {
  /** Alleen gezet als iemand zelf op een duimpje tikte; swipen telt niet. */
  rating: Rating | null;
  /** Wanneer de beoordeling is gegeven (ISO-tijd), voor later gebruik. */
  ratedAt?: string;
  saved: boolean;
}

export type InteractionStore = Record<number, Interaction>;
