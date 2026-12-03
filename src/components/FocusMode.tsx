import { useRef } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Bookmark, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import { tileColor } from '../lib/tileColor';
import type { Question } from '../types';
import Wordmark from './Wordmark';

interface Props {
  question: Question;
  saved: boolean;
  onClose: () => void;
  onToggleSave: () => void;
  /** Alleen meegeven als er een volgende vraag is: dan kun je swipen. */
  onSwipe?: (direction: 'left' | 'right') => void;
}

const SWIPE_THRESHOLD = 110;

/** Sleepbare vraagtekst met stempels. Wordt per vraag opnieuw gemount, zodat `x` altijd bij 0 begint. */
function SwipeLayer({
  text,
  onSwipe,
}: {
  text: string;
  onSwipe?: (direction: 'left' | 'right') => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-6, 0, 6]);
  const likeOpacity = useTransform(x, [16, 110], [0, 1]);
  const likeScale = useTransform(x, [16, 110], [0.75, 1]);
  const dislikeOpacity = useTransform(x, [-110, -16], [1, 0]);
  const dislikeScale = useTransform(x, [-110, -16], [1, 0.75]);
  const busy = useRef(false);

  const flyOut = (direction: 'left' | 'right') => {
    if (!onSwipe || busy.current) return;
    busy.current = true;
    const target = (direction === 'right' ? 1 : -1) * (window.innerWidth + 200);
    animate(x, target, { type: 'spring', stiffness: 260, damping: 26 }).then(() => onSwipe(direction));
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > SWIPE_THRESHOLD) flyOut('right');
    else if (info.offset.x < -SWIPE_THRESHOLD) flyOut('left');
  };

  return (
    <>
      {onSwipe && (
        <>
          <motion.div
            style={{ opacity: likeOpacity, scale: likeScale }}
            className="pointer-events-none absolute left-1/2 top-24 z-20 flex -translate-x-1/2 rotate-[-5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-on-accent"
          >
            <ThumbsUp size={20} strokeWidth={2.5} />
            <span className="text-base font-bold">Wel mijn ding</span>
          </motion.div>
          <motion.div
            style={{ opacity: dislikeOpacity, scale: dislikeScale }}
            className="pointer-events-none absolute left-1/2 top-24 z-20 flex -translate-x-1/2 rotate-[5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-on-accent"
          >
            <ThumbsDown size={20} strokeWidth={2.5} />
            <span className="text-base font-bold">Niet mijn ding</span>
          </motion.div>
        </>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        style={{ x, rotate }}
        drag={onSwipe ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={onSwipe ? handleDragEnd : undefined}
        className="flex flex-1 items-center justify-center"
      >
        <p className="max-w-3xl select-none text-center font-serif text-[9.5vw] font-bold leading-[1.08] tracking-[-0.01em] sm:text-6xl">
          {text}
        </p>
      </motion.div>
    </>
  );
}

export default function FocusMode({ question, saved, onClose, onToggleSave, onSwipe }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-50 flex flex-col overflow-hidden px-7 py-6 text-tile-ink transition-colors duration-300 ${tileColor[question.category]}`}
    >
      <div className="flex items-center justify-between">
        <Wordmark className="text-tile-ink/70" />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleSave}
            aria-label="Vraag opslaan"
            className="rounded-full p-2.5 transition-colors hover:bg-tile-ink/10"
          >
            <Bookmark size={20} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Focusmodus sluiten"
            className="rounded-full p-2.5 transition-colors hover:bg-tile-ink/10"
          >
            <X size={22} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <SwipeLayer key={question.id} text={question.text} onSwipe={onSwipe} />
    </motion.div>
  );
}
