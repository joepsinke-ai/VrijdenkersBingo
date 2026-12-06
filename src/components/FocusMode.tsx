import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Bookmark, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import { useEdition } from '../lib/edition';
import { useWeergave } from '../lib/weergave';
import { questionTileColor } from '../lib/tileColor';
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
  /** Alleen meegeven als er een volgende vraag is: dan kun je swipen. */
  onSwipe?: (direction: 'left' | 'right') => void;
}

const SWIPE_THRESHOLD = 110;

interface FocusCardHandle {
  flyOut: (direction: 'left' | 'right') => void;
}

/** Eén kaart in de stapel. Alleen de bovenste (depth 0) is sleepbaar en toont stempels. */
function FocusCard({
  question,
  depth,
  onSwipe,
  ref,
}: {
  question: Question;
  depth: number;
  onSwipe?: (direction: 'left' | 'right') => void;
  ref?: Ref<FocusCardHandle>;
}) {
  const isTop = depth === 0;
  const edition = useEdition();
  const { liggend } = useWeergave();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const likeOpacity = useTransform(x, [16, 110], [0, 1]);
  const likeScale = useTransform(x, [16, 110], [0.75, 1]);
  const dislikeOpacity = useTransform(x, [-110, -16], [1, 0]);
  const dislikeScale = useTransform(x, [-110, -16], [1, 0.75]);
  const busy = useRef(false);
  const canSwipe = isTop && !!onSwipe;

  const flyOut = (direction: 'left' | 'right') => {
    if (!onSwipe || busy.current) return;
    busy.current = true;
    const target = (direction === 'right' ? 1 : -1) * ((liggend ? window.innerHeight : window.innerWidth) + 200);
    // Korte, versnellende beweging: de volgende kaart staat er meteen, zonder lange uitloop.
    animate(x, target, { duration: 0.28, ease: [0.4, 0, 1, 1] }).then(() => onSwipe(direction));
  };

  useImperativeHandle(ref, () => ({ flyOut }));

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const afstand = liggend ? info.offset.y : info.offset.x;
    if (afstand > SWIPE_THRESHOLD) flyOut('right');
    else if (afstand < -SWIPE_THRESHOLD) flyOut('left');
  };

  const scale = 1 - Math.min(depth, 2) * 0.03;

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x: isTop && !liggend ? x : 0, y: isTop && liggend ? x : undefined, rotate: isTop && !liggend ? rotate : 0, zIndex: 10 - depth }}
      initial={liggend ? { scale: scale - 0.02, opacity: 0 } : { scale: scale - 0.02, y: 6, opacity: 0 }}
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
        {canSwipe && (
          <>
            <motion.div
              style={{ opacity: likeOpacity, scale: likeScale }}
              className="draai-mee pointer-events-none absolute left-1/2 top-24 z-20 flex -translate-x-1/2 rotate-[-5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-[#fffdfb]"
            >
              <ThumbsUp size={20} strokeWidth={2.5} />
              <span className="text-base font-bold">Wel mijn ding</span>
            </motion.div>
            <motion.div
              style={{ opacity: dislikeOpacity, scale: dislikeScale }}
              className="draai-mee pointer-events-none absolute left-1/2 top-24 z-20 flex -translate-x-1/2 rotate-[5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-[#fffdfb]"
            >
              <ThumbsDown size={20} strokeWidth={2.5} />
              <span className="text-base font-bold">Niet mijn ding</span>
            </motion.div>
          </>
        )}
        <VraagTekst className="max-h-full max-w-3xl select-none hyphens-auto break-words text-center font-serif text-[calc(8.5vw*var(--kaart-schaal,1))] font-bold leading-[1.08] tracking-[-0.01em] sm:text-[calc(3.75rem*var(--kaart-schaal,1))]">{question.text}</VraagTekst>
      </div>
    </motion.div>
  );
}

export default function FocusMode({ question, upcoming = [], saved, onClose, onToggleSave, onSwipe }: Props) {
  const { liggend } = useWeergave();
  const stack = [question, ...upcoming.slice(0, 2)];
  // Per vraag-id, zodat een wegvliegende kaart de koppeling van de nieuwe bovenste kaart niet wist.
  const cardHandles = useRef(new Map<number, FocusCardHandle>());

  // Toetsenbord op de laptop: pijltjes links/rechts swipen de kaart, Escape sluit de grote weergave.
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (!e.repeat) {
        // Bij 'Grotere tekst' staat de kaart op zijn kant: omlaag is wel, omhoog is niet.
        const wel = e.key === 'ArrowRight' || (liggend && e.key === 'ArrowDown');
        const niet = e.key === 'ArrowLeft' || (liggend && e.key === 'ArrowUp');
        if (!wel && !niet) return;
        e.preventDefault();
        cardHandles.current.get(question.id)?.flyOut(wel ? 'right' : 'left');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, question.id, liggend]);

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
            <button
              type="button"
              onClick={onToggleSave}
              aria-label="Vraag opslaan"
              className="draai-mee rounded-full p-3 transition-colors hover:bg-tile-ink/10"
            >
              <Bookmark size={20} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} />
            </button>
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
      </div>
    </motion.div>
  );
}
