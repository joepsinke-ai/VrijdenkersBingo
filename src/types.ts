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
  | 'Luchtig & Kroegpraat'
  | 'Buiten jezelf';

export interface Question {
  id: number;
  text: string;
  category: Category;
  mood: Mood;
  company: Company;
  /** Toont het label "Nieuw" in de app, tot de vraag is beoordeeld. */
  isNew?: boolean;
  /** Alleen tonen bij deze feestdag(en). Leeg = altijd bruikbaar. */
  holidays?: HolidayIntake[];
}

export type CompanyIntake =
  | 'Hechte vrienden'
  | 'Nieuwe kennissen'
  | 'Familie'
  | "Met z'n tweeën"
  | "Collega's";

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

export interface Interaction {
  likes: number;
  dislikes: number;
  saved: boolean;
}

export type InteractionStore = Record<number, Interaction>;
