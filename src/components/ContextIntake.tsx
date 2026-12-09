import { useLayoutEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEdition } from '../lib/edition';
import type { CompanyIntake, IntakeContext, MoodIntake } from '../types';
import FloatingBar from './FloatingBar';
import Wordmark from './Wordmark';
import WeergaveKnop from './WeergaveKnop';

interface Option<T extends string> {
  value: T;
  /** Volle kleur als de tegel gekozen is. */
  selected: string;
  /** Lichte tint van dezelfde kleur als de tegel niet gekozen is. */
  idle: string;
}

const companyOptions: Option<CompanyIntake>[] = [
  { value: 'Hechte vrienden', selected: 'bg-tile-rose', idle: 'bg-tile-rose/40 dark:bg-tile-rose/20' },
  { value: 'Nieuwe kennissen', selected: 'bg-tile-peach', idle: 'bg-tile-peach/40 dark:bg-tile-peach/20' },
  { value: 'Familie', selected: 'bg-tile-mint', idle: 'bg-tile-mint/40 dark:bg-tile-mint/20' },
  { value: "Met z'n tweeën", selected: 'bg-tile-lavender', idle: 'bg-tile-lavender/40 dark:bg-tile-lavender/20' },
  { value: "Collega's", selected: 'bg-tile-sky', idle: 'bg-tile-sky/40 dark:bg-tile-sky/20' },
  { value: 'Alleen', selected: 'bg-tile-lilac', idle: 'bg-tile-lilac/40 dark:bg-tile-lilac/20' },
];

const moodOptions: Option<MoodIntake>[] = [
  { value: 'Luchtig', selected: 'bg-tile-butter', idle: 'bg-tile-butter/40 dark:bg-tile-butter/20' },
  { value: 'Verdiepend', selected: 'bg-tile-lavender', idle: 'bg-tile-lavender/40 dark:bg-tile-lavender/20' },
];

interface Props {
  initial?: Partial<IntakeContext>;
  onComplete: (context: IntakeContext) => void;
  onHome: () => void;
}

function Question({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <p className="text-[17px] font-semibold">{title}</p>
      <p className="mt-1 text-sm text-ink-soft">{hint}</p>
      <div className="mt-3.5 grid grid-cols-2 gap-2">{children}</div>
    </div>
  );
}

function OptionTile<T extends string>({
  option,
  selected,
  onSelect,
}: {
  option: Option<T>;
  selected: boolean;
  onSelect: (value: T) => void;
}) {
  const festive = useEdition() === 'feestdagen';
  // Op het donkergroen van de Feestdagen-editie zijn niet-gekozen knoppen omlijnd in plaats van doorschijnend.
  const idleClass = festive ? 'border-line bg-surface/60 text-ink' : `${option.idle} border-ink/25 text-ink`;
  const selectedClass = festive
    ? `${option.selected} border-transparent text-tile-ink`
    : `${option.selected} border-tile-ink text-tile-ink`;
  return (
    <button
      type="button"
      onClick={() => onSelect(option.value)}
      aria-pressed={selected}
      className={`flex min-h-14 w-full items-center justify-center rounded-full border-[1.5px] px-4 py-2 text-center text-[15px] font-semibold leading-tight transition-colors duration-150 active:scale-[0.98] ${
        selected ? selectedClass : idleClass
      }`}
    >
      {option.value}
    </button>
  );
}

export default function ContextIntake({ initial, onComplete, onHome }: Props) {
  // Begin bovenaan: anders blijft de scrollpositie van het vorige scherm staan.
  useLayoutEffect(() => {
    // Accolades nodig: sommige browsers geven bij scrollTo een Promise terug, en die mag het effect niet teruggeven.
    window.scrollTo(0, 0);
  }, []);
  const festive = useEdition() === 'feestdagen';
  const [company, setCompany] = useState<CompanyIntake | undefined>(initial?.company);
  const [moods, setMoods] = useState<MoodIntake[]>(initial?.moods?.length ? initial.moods : ['Luchtig', 'Verdiepend']);

  const canSubmit = Boolean(company && moods.length > 0);
  const waitLabel = !company ? 'Kies eerst met wie je bent' : 'Kies nog een soort gesprek';

  const toggleMood = (mood: MoodIntake) =>
    setMoods((current) => (current.includes(mood) ? current.filter((m) => m !== mood) : [...current, mood]));

  return (
    <div className={`mx-auto flex min-h-dvh w-full max-w-lg flex-col px-6 pb-32 ${festive ? 'pt-9' : 'pt-4'}`}>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mb-8"
      >
        <div className="-ml-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={onHome}
            aria-label="Terug naar home"
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-ink/10"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>
          <Wordmark />
          <WeergaveKnop className="ml-auto" />
        </div>
        <h1 className="mt-6 font-serif text-[38px] font-extrabold leading-[1.05] tracking-[-0.02em]">Even afstemmen</h1>
      </motion.div>

      <div className="flex flex-col gap-8">
        <Question title="Met wie ben je?" hint="Selecteer hier één optie">
          {companyOptions.map((option) => (
            <OptionTile key={option.value} option={option} selected={option.value === company} onSelect={setCompany} />
          ))}
        </Question>
        <Question title="Wat voor gesprek?" hint="Kies één of beide opties">
          {moodOptions.map((option) => (
            <OptionTile key={option.value} option={option} selected={moods.includes(option.value)} onSelect={toggleMood} />
          ))}
        </Question>
      </div>

      <FloatingBar plain>
        {canSubmit ? (
          <motion.button
            type="button"
            onClick={() => onComplete({ company: company!, moods: moodOptions.map((m) => m.value).filter((m) => moods.includes(m)) })}
            whileTap={{ scale: 0.98 }}
            className="flex min-h-[54px] flex-1 items-center justify-center gap-1.5 rounded-full bg-accent-deep px-6 text-base font-semibold text-on-accent shadow-float transition-colors duration-200 hover:bg-accent"
          >
            Naar de vragen
            <ChevronRight size={18} strokeWidth={2.5} />
          </motion.button>
        ) : (
          <button
            type="button"
            disabled
            className="min-h-[54px] flex-1 cursor-not-allowed rounded-full border-[1.5px] border-ink/35 bg-paper px-6 text-base font-semibold text-ink-soft"
          >
            {waitLabel}
          </button>
        )}
      </FloatingBar>
    </div>
  );
}
