import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Bookmark, X } from 'lucide-react';
import { useEdition } from '../lib/edition';
import { useWeergave } from '../lib/weergave';
import { questionTileColor } from '../lib/tileColor';
import type { Beweging } from './QuestionCard';
import SnowCap from './SnowCap';
import VraagTekst from './VraagTekst';
import type { Question } from '../types';
import Wordmark from './Wordmark';
import WeergaveKnop from './WeergaveKnop';

interface Props {
  question: Question;
  /** De volgende vragen, die als kaarten achter de bovenste liggen. */
  upcoming?: Question[];
  saved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
  /** Is er een vorige vraag om naar terug te gaan? */
  canPrev?: boolean;
  /** De vraag die net met 'Vorige' is teruggehaald. */
  terugId?: number | null;
  /** Swipen (links of rechts) is verder naar de volgende vraag; met de pijltjestoetsen is rechts verder en links terug. */
  onSwipe?: (beweging: Beweging) => void;
}

const SWIPE_THRESHOLD = 110;

interface FocusCardHandle {
  flyOut: (direction: 'left' | 'right', beweging?: Beweging) => void;
}

/** Eén kaart in de stapel. Alleen de bovenste (depth 0) is sleepbaar. */
function FocusCard({
  question,
  depth,
  komtTerug,
  onSwipe,
  ref,
}: {
  question: Question;
  depth: number;
  komtTerug: boolean;
  onSwipe?: (beweging: Beweging) => void;
  ref?: Ref<FocusCardHandle>;
}) {
  const isTop = depth === 0;
  const edition = useEdition();
  const { liggend } = useWeergave();
  // De vorige vraag schuift van rechts over de huidige heen (daar verliet hij het scherm); zo zie je nooit de volgende vraag tussendoor.
  const afstandBuiten = (liggend ? window.innerHeight : window.innerWidth) + 200;
  const x = useMotionValue(komtTerug ? afstandBuiten : 0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const busy = useRef(false);
  const canSwipe = isTop && !!onSwipe;

  const flyOut = (direction: 'left' | 'right', beweging: Beweging = direction === 'right' ? 'next' : 'prev') => {
    if (!onSwipe || busy.current) return;
    // Terug: de huidige kaart blijft liggen, de vorige vraag komt er van rechts overheen.
    if (beweging === 'prev') {
      onSwipe(beweging);
      return;
    }
    busy.current = true;
    const target = (direction === 'right' ? 1 : -1) * afstandBuiten;
    // Korte, versnellende beweging: de volgende kaart staat er meteen, zonder lange uitloop.
    animate(x, target, { duration: 0.28, ease: [0.4, 0, 1, 1] }).then(() => onSwipe(beweging));
  };

  useImperativeHandle(ref, () => ({ flyOut }));

  useEffect(() => {
    if (komtTerug) animate(x, 0, { duration: 0.28, ease: [0, 0, 0.2, 1] });
    // Alleen bij het verschijnen van de kaart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Een kaart die onderin de stapel ligt staat altijd in het midden (bv. na een losgelaten sleep).
  useEffect(() => {
    if (!isTop) x.set(0);
  }, [isTop, x]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const afstand = liggend ? info.offset.y : info.offset.x;
    // Swipen naar links of rechts gaat allebei naar de volgende vraag.
    if (afstand > SWIPE_THRESHOLD) flyOut('right', 'next');
    else if (afstand < -SWIPE_THRESHOLD) flyOut('left', 'next');
  };

  const scale = 1 - Math.min(depth, 2) * 0.03;

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x: isTop && !liggend ? x : 0, y: isTop && liggend ? x : undefined, rotate: isTop && !liggend ? rotate : 0, zIndex: 10 - depth }}
      initial={
        komtTerug
          ? { scale, opacity: 1 }
          : liggend
            ? { scale: scale - 0.02, opacity: 0 }
            : { scale: scale - 0.02, y: 6, opacity: 0 }
      }
      animate={liggend ? { scale, opacity: 1 } : { scale, y: 0, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      drag={canSwipe ? (liggend ? 'y' : 'x') : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={canSwipe ? handleDragEnd : undefined}
    >
      <div
        aria-hidden={!isTop}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-tile p-8 ${liggend ? 'py-28' : ''} text-tile-ink shadow-tile ${
          edition === 'feestdagen' ? 'border-[1.5px] border-accent' : 'border border-tile-ink/15'
        } ${questionTileColor(question, edition)}`}
      >
        {edition === 'feestdagen' && <SnowCap />}
        <VraagTekst className="max-h-full max-w-3xl select-none hyphens-auto break-words text-center font-serif text-[calc(8.5vw*var(--kaart-schaal,1)*var(--tekst-fit,1))] font-bold leading-[1.08] tracking-[-0.01em] sm:text-[calc(3.75rem*var(--kaart-schaal,1)*var(--tekst-fit,1))]">{question.text}</VraagTekst>
      </div>
    </motion.div>
  );
}

export default function FocusMode({ question, upcoming = [], saved, canPrev = false, terugId = null, onClose, onToggleSave, onSwipe }: Props) {
  const { liggend } = useWeergave();
  const stack = [question, ...upcoming.slice(0, 2)];
  // Per vraag-id, zodat een wegvliegende kaart de koppeling van de nieuwe bovenste kaart niet wist.
  const cardHandles = useRef(new Map<number, FocusCardHandle>());

  // Toetsenbord op de laptop: pijl rechts is de volgende vraag, pijl links de vorige, Escape sluit de grote weergave.
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (!e.repeat) {
        // Bij 'Grotere tekst' staat de kaart op zijn kant: omlaag is volgende, omhoog is vorige.
        const volgende = e.key === 'ArrowRight' || (liggend && e.key === 'ArrowDown');
        const vorige = e.key === 'ArrowLeft' || (liggend && e.key === 'ArrowUp');
        if (!volgende && !vorige) return;
        if (vorige && !canPrev) return;
        e.preventDefault();
        cardHandles.current.get(question.id)?.flyOut(volgende ? 'right' : 'left', volgende ? 'next' : 'prev');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, question.id, liggend, canPrev]);

  const opslaanKnop = (
    <button
      type="button"
      onClick={onToggleSave}
      aria-label="Vraag opslaan"
      className="draai-mee rounded-full p-3 transition-colors hover:bg-tile-ink/10"
    >
      <Bookmark size={20} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 overflow-hidden bg-paper p-3 sm:p-4"
    >
      <div className="relative h-full w-full">
        <AnimatePresence mode="popLayout">
          {stack
            .map((q, i) => (
              <FocusCard
                key={q.id}
                ref={(handle) => {
                  if (handle) cardHandles.current.set(q.id, handle);
                  else cardHandles.current.delete(q.id);
                }}
                question={q}
                depth={i}
                komtTerug={i === 0 && question.id === terugId}
                onSwipe={onSwipe}
              />
            ))
            .reverse()}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-6 pt-5 text-tile-ink">
          {/* Bij liggend lezen is het logo overbodig; de tekst staat dan precies in het midden. */}
          <div className="flex h-[46px] items-center">{!liggend && <Wordmark className="text-tile-ink/70" />}</div>
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex items-center gap-1">
            {!liggend && opslaanKnop}
            <button
              type="button"
              onClick={onClose}
              aria-label="Focusmodus sluiten"
              className="draai-mee rounded-full p-3 transition-colors hover:bg-tile-ink/10"
            >
              <X size={22} strokeWidth={2.2} />
            </button>
            </div>
            <WeergaveKnop kaal />
          </div>
        </div>

        {/* Liggend is rechtsonder op het scherm voor de lezer rechtsboven. */}
        {liggend && <div className="absolute bottom-5 right-6 z-30 text-tile-ink">{opslaanKnop}</div>}
      </div>
    </motion.div>
  );
}
