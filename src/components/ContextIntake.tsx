import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { IntakeContext, MoodIntake } from '../types';
import FloatingBar from './FloatingBar';
import Wordmark from './Wordmark';

const moodOptions: MoodIntake[] = [
  'Verdiepend & Eerlijk',
  'Luchtig & Humoristisch',
  'Filosofisch & Prikkelend',
  'Creatief & Spel',
  'Inspirerend & Positief',
];

interface Props {
  initial?: Partial<IntakeContext>;
  onComplete: (context: IntakeContext) => void;
  onHome: () => void;
}

export default function ContextIntake({ initial, onComplete, onHome }: Props) {
  const [mood, setMood] = useState<MoodIntake | undefined>(initial?.mood);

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
        <h1 id="zin-in" className="mt-8 font-serif text-4xl font-bold leading-[1.06] tracking-[-0.01em]">
          Waar heb je zin in?
        </h1>
      </motion.div>

      <div role="group" aria-labelledby="zin-in" className="flex flex-wrap gap-2">
        {moodOptions.map((option) => {
          const selected = option === mood;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setMood(option)}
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

      <FloatingBar>
        <motion.button
          type="button"
          disabled={!mood}
          onClick={() => mood && onComplete({ mood })}
          whileTap={mood ? { scale: 0.98 } : undefined}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-6 py-3.5 text-base font-semibold transition-colors duration-200 ${
            mood ? 'bg-accent text-on-accent hover:bg-accent-deep' : 'cursor-not-allowed bg-ink/10 text-ink-soft'
          }`}
        >
          Genereer vragen
          <ChevronRight size={18} strokeWidth={2.5} />
        </motion.button>
      </FloatingBar>
    </div>
  );
}
