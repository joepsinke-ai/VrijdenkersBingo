import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Check, ChevronLeft, ChevronRight, Hand, Heart, House, Sun, User, Users, Waves, type LucideIcon } from 'lucide-react';
import type { CompanyIntake, IntakeContext, MoodIntake } from '../types';
import FloatingBar from './FloatingBar';
import Wordmark from './Wordmark';

interface Option<T extends string> {
  value: T;
  icon: LucideIcon;
  /** Volle kleur als de tegel gekozen is. */
  selected: string;
  /** Lichte tint van dezelfde kleur als de tegel niet gekozen is. */
  idle: string;
}

const companyOptions: Option<CompanyIntake>[] = [
  { value: 'Hechte vrienden', icon: Heart, selected: 'bg-tile-rose', idle: 'bg-tile-rose/40 dark:bg-tile-rose/20' },
  { value: 'Nieuwe kennissen', icon: Hand, selected: 'bg-tile-peach', idle: 'bg-tile-peach/40 dark:bg-tile-peach/20' },
  { value: 'Familie', icon: House, selected: 'bg-tile-mint', idle: 'bg-tile-mint/40 dark:bg-tile-mint/20' },
  { value: "Met z'n tweeën", icon: Users, selected: 'bg-tile-lavender', idle: 'bg-tile-lavender/40 dark:bg-tile-lavender/20' },
  { value: "Collega's", icon: Briefcase, selected: 'bg-tile-sky', idle: 'bg-tile-sky/40 dark:bg-tile-sky/20' },
  { value: 'Alleen', icon: User, selected: 'bg-tile-lilac', idle: 'bg-tile-lilac/40 dark:bg-tile-lilac/20' },
];

const moodOptions: Option<MoodIntake>[] = [
  { value: 'Luchtig', icon: Sun, selected: 'bg-tile-butter', idle: 'bg-tile-butter/40 dark:bg-tile-butter/20' },
  { value: 'Verdiepend', icon: Waves, selected: 'bg-tile-lavender', idle: 'bg-tile-lavender/40 dark:bg-tile-lavender/20' },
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
  const Icon = option.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(option.value)}
      aria-pressed={selected}
      title={option.value}
      className={`flex min-h-14 w-full min-w-0 items-center gap-2 overflow-hidden rounded-tile py-2 pl-3 pr-2.5 min-[380px]:gap-2.5 min-[380px]:pl-3.5 min-[380px]:pr-3 text-left text-[15px] font-semibold leading-tight transition-colors duration-150 active:scale-[0.98] ${
        selected ? `${option.selected} text-tile-ink` : `${option.idle} text-ink`
      }`}
    >
      <Icon size={20} strokeWidth={1.8} aria-hidden className="shrink-0 max-[379px]:hidden" />
      <span className="min-w-0 flex-1 truncate">{option.value}</span>
      {selected ? (
        <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-tile-ink text-[#fefefc]">
          <Check size={12} strokeWidth={3.5} aria-hidden />
        </span>
      ) : (
        <span aria-hidden className="h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-ink/35" />
      )}
    </button>
  );
}

export default function ContextIntake({ initial, onComplete, onHome }: Props) {
  const [company, setCompany] = useState<CompanyIntake | undefined>(initial?.company);
  const [moods, setMoods] = useState<MoodIntake[]>(initial?.moods?.length ? initial.moods : ['Luchtig', 'Verdiepend']);

  const canSubmit = Boolean(company && moods.length > 0);
  const waitLabel = !company ? 'Kies eerst met wie je zit' : 'Kies nog een soort gesprek';

  const toggleMood = (mood: MoodIntake) =>
    setMoods((current) => (current.includes(mood) ? current.filter((m) => m !== mood) : [...current, mood]));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-6 pb-32 pt-4">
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
        </div>
        <h1 className="mt-6 font-serif text-[38px] font-extrabold leading-[1.05] tracking-[-0.02em]">Even afstemmen</h1>
      </motion.div>

      <div className="flex flex-col gap-8">
        <Question title="Met wie zit je?" hint="Selecteer hier één optie">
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
