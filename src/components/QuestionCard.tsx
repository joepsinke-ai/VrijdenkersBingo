import { forwardRef, useImperativeHandle } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { ArrowRight, Bookmark, Maximize2, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useEdition } from '../lib/edition';
import { useWeergave } from '../lib/weergave';
import { questionTileColor } from '../lib/tileColor';
import SnowCap from './SnowCap';
import VraagTekst from './VraagTekst';
import type { Question } from '../types';

interface Props {
  question: Question;
  isTop: boolean;
  saved: boolean;
  stackDepth: number;
  onSwipe: (direction: 'left' | 'right') => void;
  onChoose: (direction: 'left' | 'right') => void;
  onSkip: () => void;
  onToggleSave: () => void;
  onFocus: () => void;
}

export interface QuestionCardHandle {
  flyOut: (direction: 'left' | 'right') => void;
}

const SWIPE_THRESHOLD = 110;
const FLY_OUT_DISTANCE = 600;

const QuestionCard = forwardRef<QuestionCardHandle, Props>(function QuestionCard(
  { question, isTop, saved, stackDepth, onSwipe, onChoose, onSkip, onToggleSave, onFocus },
  ref,
) {
  const edition = useEdition();
  const festive = edition === 'feestdagen';
  const { liggend } = useWeergave();
  // Veegwaarde: horizontaal, of verticaal als 'Grotere tekst' aanstaat (de kaart staat dan op zijn kant).
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const likeOpacity = useTransform(x, [16, 110], [0, 1]);
  const likeScale = useTransform(x, [16, 110], [0.75, 1]);
  const dislikeOpacity = useTransform(x, [-110, -16], [1, 0]);
  const dislikeScale = useTransform(x, [-110, -16], [1, 0.75]);
  const flyOut = (direction: 'left' | 'right') => {
    const target = direction === 'right' ? FLY_OUT_DISTANCE : -FLY_OUT_DISTANCE;
    animate(x, target, { type: 'spring', stiffness: 260, damping: 26 }).then(() => onSwipe(direction));
  };

  useImperativeHandle(ref, () => ({ flyOut }));

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const afstand = liggend ? info.offset.y : info.offset.x;
    if (afstand > SWIPE_THRESHOLD) {
      flyOut('right');
    } else if (afstand < -SWIPE_THRESHOLD) {
      flyOut('left');
    }
  };

  const scale = 1 - Math.min(stackDepth, 2) * 0.045;
  const translateY = Math.min(stackDepth, 2) * 14;

  return (
    <motion.div
      className="absolute inset-0"
      style={{
        x: isTop && !liggend ? x : 0,
        y: isTop && liggend ? x : undefined,
        rotate: isTop && !liggend ? rotate : 0,
        zIndex: 10 - stackDepth,
      }}
      initial={liggend ? { scale: scale - 0.02, opacity: 0 } : { scale: scale - 0.02, y: translateY + 6, opacity: 0 }}
      animate={liggend ? { scale, opacity: 1 } : { scale, y: translateY, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      drag={isTop ? (liggend ? 'y' : 'x') : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={isTop ? handleDragEnd : undefined}
    >
      <div
        aria-hidden={!isTop}
        inert={!isTop}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-tile p-7 text-tile-ink shadow-tile ${
          festive ? 'border-[1.5px] border-accent' : 'border border-tile-ink/15'
        } ${questionTileColor(question, edition)} ${
          isTop ? '' : 'pointer-events-none'
        }`}
      >
        {festive && <SnowCap />}
        {isTop && (
          <>
            <motion.div
              style={{ opacity: likeOpacity, scale: likeScale }}
              className="draai-mee pointer-events-none absolute left-1/2 top-9 z-20 flex -translate-x-1/2 rotate-[-5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-[#fffdfb]"
            >
              <ThumbsUp size={20} strokeWidth={2.5} />
              <span className="text-base font-bold">Wel mijn ding</span>
            </motion.div>
            <motion.div
              style={{ opacity: dislikeOpacity, scale: dislikeScale }}
              className="draai-mee pointer-events-none absolute left-1/2 top-9 z-20 flex -translate-x-1/2 rotate-[5deg] items-center gap-2 whitespace-nowrap rounded-full bg-tile-ink px-5 py-2.5 text-[#fffdfb]"
            >
              <ThumbsDown size={20} strokeWidth={2.5} />
              <span className="text-base font-bold">Niet mijn ding</span>
            </motion.div>
          </>
        )}

        <div className={`relative z-10 flex h-full ${liggend ? 'flex-row' : 'flex-col'}`}>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="-mx-3 -mt-3 flex min-h-11 items-start justify-between">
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
              onClick={onFocus}
              aria-label="Stel deze vraag"
              className="draai-mee rounded-full p-3 transition-colors hover:bg-tile-ink/10"
            >
              <Maximize2 size={20} strokeWidth={2.2} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center">
            <VraagTekst className="max-h-full w-full hyphens-auto break-words text-center font-serif text-[calc(1.875rem*var(--kaart-schaal,1))] font-bold leading-[1.12] tracking-[-0.01em] sm:text-[calc(2.125rem*var(--kaart-schaal,1))]">{question.text}</VraagTekst>
          </div>

          </div>

          {/* Liggend: de knoppen staan als kolom links, zodat boven (niet) en onder (wel) bij de veegrichting passen. */}
          <div
            className={
              liggend
                ? 'order-first -ml-2 mr-1 flex flex-col items-center justify-center gap-6'
                : 'mt-4 flex items-center justify-center gap-6'
            }
          >
            <button
              type="button"
              aria-label="Niet mijn ding"
              onClick={() => onChoose('left')}
              className="draai-mee flex h-16 w-16 items-center justify-center rounded-full border-[1.5px] border-tile-ink/50 transition-[transform,background-color] hover:bg-tile-ink/10 active:scale-95"
            >
              <ThumbsDown size={26} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              aria-label="Nieuwe vraag"
              onClick={onSkip}
              className="draai-mee flex h-12 w-12 items-center justify-center rounded-full transition-[transform,background-color] hover:bg-tile-ink/10 active:scale-95"
            >
              <ArrowRight size={24} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              aria-label="Wel mijn ding"
              onClick={() => onChoose('right')}
              className="draai-mee flex h-16 w-16 items-center justify-center rounded-full border-[1.5px] border-tile-ink/50 transition-[transform,background-color] hover:bg-tile-ink/10 active:scale-95"
            >
              <ThumbsUp size={26} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default QuestionCard;
