export type Mood =
  | 'Verdiepend'
  | 'Eerlijk'
  | 'Luchtig'
  | 'Humor'
  | 'Filosofisch'
  | 'Inspirerend'
  | 'Positief'
  | 'Creatief';

export type Company = 'Hecht' | 'Vrienden' | 'Allen';

export type Category =
  | 'Weekend & Reflectie'
  | 'Jaaroverzicht & Feestdagen'
  | 'Nieuw Jaar & Toekomst'
  | 'Filosofie & Verdieping'
  | 'Luchtig & Kroegpraat';

export interface Question {
  id: number;
  text: string;
  category: Category;
  mood: Mood;
  company: Company;
  /** Alleen tonen bij deze feestdag(en). Leeg = altijd bruikbaar. */
  holidays?: HolidayIntake[];
}

export type MoodIntake =
  | 'Verdiepend & Eerlijk'
  | 'Luchtig & Humoristisch'
  | 'Filosofisch & Prikkelend'
  | 'Creatief & Spel'
  | 'Inspirerend & Positief';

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
  mood: MoodIntake;
}

export interface Interaction {
  likes: number;
  dislikes: number;
  saved: boolean;
}

export type InteractionStore = Record<number, Interaction>;
