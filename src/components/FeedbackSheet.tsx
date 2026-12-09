import { useEffect, useId, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEdition } from '../lib/edition';
import { sessionFields, submitFeedback, type FeedbackSession, type FeedbackSource } from '../lib/feedback';

const againOptions = [
  { value: 'Ja', selected: 'bg-tile-mint', idle: 'bg-tile-mint/40 dark:bg-tile-mint/20' },
  { value: 'Misschien', selected: 'bg-tile-butter', idle: 'bg-tile-butter/40 dark:bg-tile-butter/20' },
  { value: 'Nee', selected: 'bg-tile-rose', idle: 'bg-tile-rose/40 dark:bg-tile-rose/20' },
] as const;

const fieldClass =
  'w-full rounded-tile border border-line bg-surface px-4 py-3 text-base leading-[1.5] text-ink placeholder:text-ink-soft/70 transition-colors focus:border-ink focus:outline-none';
const labelClass = 'mb-2 block text-[15px] font-semibold';

interface Props {
  source: FeedbackSource;
  session: FeedbackSession;
  onClose: () => void;
  onSent: () => void;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function FeedbackSheet({ source, session, onClose, onSent }: Props) {
  const titleId = useId();
  const festive = useEdition() === 'feestdagen';
  const [experience, setExperience] = useState('');
  const [missing, setMissing] = useState('');
  const [again, setAgain] = useState('');
  const [contact, setContact] = useState('');
  const [akkoord, setAkkoord] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Naam of e-mail is een persoonsgegeven: dan eerst akkoord.
  const heeftContact = contact.trim().length > 0;
  const canSend = experience.trim().length > 0 && (!heeftContact || akkoord) && status !== 'sending';
  const hasSession = session.context !== null || session.seen.length > 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    setStatus('sending');
    const ok = await submitFeedback({
      gesprek_ervaring: experience.trim(),
      mist_of_beter: missing.trim(),
      nog_eens_spelen: again,
      contact: contact.trim(),
      akkoord_privacy: heeftContact && akkoord ? 'ja' : '',
      ...sessionFields(session, source),
    });
    setStatus(ok ? 'sent' : 'error');
    if (ok) onSent();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 320 }}
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[24px] bg-paper px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-ink shadow-float"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="font-serif text-[28px] font-bold leading-[1.1]">
            {status === 'sent' ? 'Dank je wel!' : 'Vertel het ons'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sluiten"
            className="-mr-2 -mt-1 shrink-0 rounded-full p-2.5 transition-colors hover:bg-ink/10"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>

        {status === 'sent' ? (
          <div>
            <p className="mt-3 font-serif text-[17px] leading-[1.6] text-ink-soft">
              Fijn dat je de moeite nam. We lezen alles, zo maken we het samen beter.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-full bg-ink px-6 py-3.5 text-base font-semibold text-paper transition-transform active:scale-[0.98]"
            >
              Sluiten
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <p className="mt-2 font-serif text-[17px] leading-[1.6] text-ink-soft">
              Een paar woorden is genoeg. We lezen alles.
            </p>

            <label className="mt-6 block">
              <span className={labelClass}>Hoe was het gesprek?</span>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                required
                maxLength={2000}
                placeholder="Wat gebeurde er aan tafel?"
                className={`${fieldClass} resize-none`}
              />
            </label>

            <label className="mt-5 block">
              <span className={labelClass}>
                Wat miste je, of wat kan beter? <span className="font-normal text-ink-soft">(optioneel)</span>
              </span>
              <textarea
                rows={3}
                value={missing}
                onChange={(e) => setMissing(e.target.value)}
                maxLength={2000}
                className={`${fieldClass} resize-none`}
              />
            </label>

            <fieldset className="mt-5">
              <legend className={labelClass}>
                Zou je het nog eens spelen? <span className="font-normal text-ink-soft">(optioneel)</span>
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {againOptions.map((option) => {
                  const selected = again === option.value;
                  // Zelfde knoppen als op het afstemscherm (ContextIntake.tsx).
                  const idleClass = festive ? 'border-line bg-surface/60 text-ink' : `${option.idle} border-ink/25 text-ink`;
                  const selectedClass = festive
                    ? `${option.selected} border-transparent text-tile-ink`
                    : `${option.selected} border-tile-ink text-tile-ink`;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAgain(selected ? '' : option.value)}
                      className={`min-h-12 rounded-full border-[1.5px] px-2 text-[15px] font-semibold transition-colors duration-150 active:scale-[0.98] ${
                        selected ? selectedClass : idleClass
                      }`}
                    >
                      {option.value}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="mt-5 block">
              <span className={labelClass}>
                Mogen we je iets terugvragen? <span className="font-normal text-ink-soft">(optioneel)</span>
              </span>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={200}
                autoComplete="email"
                placeholder="Naam of e-mail"
                className={fieldClass}
              />
            </label>

            {heeftContact && (
              <label className="mt-3 flex items-start gap-3 text-[13px] leading-[1.5]">
                <input
                  type="checkbox"
                  checked={akkoord}
                  onChange={(e) => setAkkoord(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
                />
                <span>
                  Ik ga akkoord met de verwerking van mijn persoonsgegevens volgens de{' '}
                  {/* Nieuw tabblad, zodat de ingevulde feedback niet verloren gaat. */}
                  <a href="/privacy" target="_blank" rel="noopener" className="font-semibold underline underline-offset-2">
                    privacyverklaring
                  </a>
                  .
                </span>
              </label>
            )}

            <p className="mt-5 text-[13px] leading-[1.5] text-ink-soft">
              {/* Met naam of e-mail is het niet meer anoniem. */}
              We sturen {heeftContact ? 'ook' : 'anoniem'} mee{' '}
              {hasSession ? 'met wie je speelde, wat voor gesprek en welke vragen je zag.' : 'welke editie van het spel je gebruikt.'}
            </p>

            {status === 'error' && (
              <p role="alert" className="mt-4 text-sm font-semibold text-accent">
                Versturen lukte niet. Probeer het nog eens.
              </p>
            )}

            <button
              type="submit"
              disabled={!canSend}
              className="mt-5 w-full rounded-full bg-accent px-6 py-3.5 text-base font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-accent"
            >
              {status === 'sending' ? 'Versturen…' : 'Verstuur'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
