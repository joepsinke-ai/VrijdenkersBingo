import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { CompanyIntake, IntakeContext, MoodIntake } from '../types';
import FloatingBar from './FloatingBar';
import Wordmark from './Wordmark';

const companyOptions: CompanyIntake[] = [
  'Hechte vrienden',
  'Nieuwe kennissen',
  'Familie',
  "Met z'n tweeën",
  "Collega's",
  'Alleen',
];

const moodOptions: MoodIntake[] = ['Luchtig', 'Verdiepend'];

interface Props {
  initial?: Partial<IntakeContext>;
  onComplete: (context: IntakeContext) => void;
  onHome: () => void;
}

function OptionGroup<T extends string>({
  label,
  step,
  hint,
  options,
  isSelected,
  onSelect,
}: {
  label: string;
  step: string;
  hint?: string;
  options: T[];
  isSelected: (option: T) => boolean;
  onSelect: (option: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="flex items-baseline gap-3 font-serif text-[22px] font-bold leading-none">
        <span className="text-accent">{step}</span>
        {label}
      </p>
      {hint && <p className="mt-2 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = isSelected(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              aria-pressed={selected}
              className={`rounded-full border px-4 py-2.5 text-left text-sm font-semibold transition-colors duration-150 active:scale-[0.97] ${
                selected ? 'border-ink bg-ink text-paper' : 'border-ink/30 bg-surface hover:border-ink'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ContextIntake({ initial, onComplete, onHome }: Props) {
  const [company, setCompany] = useState<CompanyIntake | undefined>(initial?.company);
  const [moods, setMoods] = useState<MoodIntake[]>(initial?.moods ?? []);

  const canSubmit = Boolean(company && moods.length > 0);

  const toggleMood = (mood: MoodIntake) =>
    setMoods((current) => (current.includes(mood) ? current.filter((m) => m !== mood) : [...current, mood]));

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-6 pb-32 pt-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mb-10"
      >
        <button type="button" onClick={onHome} aria-label="Terug naar home" className="rounded-full">
          <Wordmark />
        </button>
        <h1 className="mt-8 font-serif text-4xl font-bold leading-[1.06] tracking-[-0.01em]">Even afstemmen</h1>
      </motion.div>

      <div className="flex flex-1 flex-col gap-9">
        <OptionGroup
          step="1"
          label="Gezelschap"
          options={companyOptions}
          isSelected={(option) => option === company}
          onSelect={setCompany}
        />
        <OptionGroup
          step="2"
          label="Soort gesprek"
          hint="Kies er één, of allebei."
          options={moodOptions}
          isSelected={(option) => moods.includes(option)}
          onSelect={toggleMood}
        />
      </div>

      <FloatingBar>
        <motion.button
          type="button"
          disabled={!canSubmit}
          onClick={() =>
            canSubmit && onComplete({ company: company!, moods: moodOptions.filter((m) => moods.includes(m)) })
          }
          whileTap={canSubmit ? { scale: 0.98 } : undefined}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-6 py-3.5 text-base font-semibold transition-colors duration-200 ${
            canSubmit ? 'bg-accent text-on-accent hover:bg-accent-deep' : 'cursor-not-allowed bg-ink/10 text-ink-soft'
          }`}
        >
          Genereer vragen
          <ChevronRight size={18} strokeWidth={2.5} />
        </motion.button>
      </FloatingBar>
    </div>
  );
}
