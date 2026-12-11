import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Bookmark, Maximize2 } from 'lucide-react';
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
  /** Deze kaart is net teruggehaald met 'Vorige': meteen zichtbaar, zonder invaden. */
  komtTerug?: boolean;
  /** Verder naar de volgende vraag of terug naar de vorige, nadat de kaart is weggevlogen. */
  onSwipe: (beweging: Beweging) => void;
  /** Is er een vorige vraag om naar terug te gaan? */
  canPrev: boolean;
  onToggleSave: () => void;
  onFocus: () => void;
}

export type Beweging = 'next' | 'prev';

export interface QuestionCardHandle {
  /** `direction` is de kant waarheen de kaart vliegt; slepen naar links is verder, naar rechts terug. Met de pijltjestoetsen is rechts juist verder. */
  flyOut: (direction: 'left' | 'right', beweging?: Beweging) => void;
}

const SWIPE_THRESHOLD = 110;

const FLY_OUT_DISTANCE = 600;

const QuestionCard = forwardRef<QuestionCardHandle, Props>(function QuestionCard(
  { question, isTop, saved, stackDepth, komtTerug = false, canPrev, onSwipe, onToggleSave, onFocus },
  ref,
) {
  const edition = useEdition();
  const festive = edition === 'feestdagen';
  const { liggend } = useWeergave();
  // Veegwaarde: horizontaal, of verticaal als 'Grotere tekst' aanstaat (de kaart staat dan op zijn kant).
  // De vorige vraag schuift van links over de huidige heen; zo zie je nooit de volgende vraag tussendoor.
  const x = useMotionValue(komtTerug ? -FLY_OUT_DISTANCE : 0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const flyOut = (direction: 'left' | 'right', beweging: Beweging = direction === 'left' ? 'next' : 'prev') => {
    // Terug: de huidige kaart blijft liggen, de vorige vraag komt er van links overheen.
    if (beweging === 'prev') {
      onSwipe(beweging);
      return;
    }
    const target = direction === 'right' ? FLY_OUT_DISTANCE : -FLY_OUT_DISTANCE;
    animate(x, target, { type: 'spring', stiffness: 260, damping: 26 }).then(() => onSwipe(beweging));
  };

  useEffect(() => {
    if (komtTerug) animate(x, 0, { type: 'spring', stiffness: 260, damping: 26 });
    // Alleen bij het verschijnen van de kaart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Een kaart die onderin de stapel ligt staat altijd in het midden (bv. na een losgelaten sleep).
  useEffect(() => {
    if (!isTop) x.set(0);
  }, [isTop, x]);

  useImperativeHandle(ref, () => ({ flyOut }));

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const afstand = liggend ? info.offset.y : info.offset.x;
    // Naar rechts is terug naar de vorige vraag (kan alleen als die er is), naar links is verder.
    if (afstand > SWIPE_THRESHOLD && canPrev) {
      flyOut('right');
    } else if (afstand < -SWIPE_THRESHOLD) {
      flyOut('left');
    }
  };

  const scale = 1 - Math.min(stackDepth, 2) * 0.045;
  const translateY = Math.min(stackDepth, 2) * 14;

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
      className="absolute inset-0"
      style={{
        x: isTop && !liggend ? x : 0,
        y: isTop && liggend ? x : undefined,
        rotate: isTop && !liggend ? rotate : 0,
        zIndex: 10 - stackDepth,
      }}
      initial={
        komtTerug
          ? liggend
            ? { scale, opacity: 1 }
            : { scale, y: translateY, opacity: 1 }
          : liggend
            ? { scale: scale - 0.02, opacity: 0 }
            : { scale: scale - 0.02, y: translateY + 6, opacity: 0 }
      }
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

        <div className={`relative z-10 flex h-full ${liggend ? 'flex-row' : 'flex-col'}`}>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="-mx-3 -mt-3 flex min-h-11 items-start justify-end gap-1">
            {!liggend && opslaanKnop}
            <button
              type="button"
              onClick={onFocus}
              aria-label="Stel deze vraag"
              className="draai-mee rounded-full p-3 transition-colors hover:bg-tile-ink/10"
            >
              <Maximize2 size={20} strokeWidth={2.2} />
            </button>
          </div>

          <div className={`flex min-h-0 flex-1 items-center ${liggend ? 'pr-7' : ''}`}>
            <VraagTekst className="max-h-full w-full hyphens-auto break-words text-center font-serif text-[calc(1.875rem*var(--kaart-schaal,1)*var(--tekst-fit,1))] font-bold leading-[1.12] tracking-[-0.01em] sm:text-[calc(2.125rem*var(--kaart-schaal,1)*var(--tekst-fit,1))]">{question.text}</VraagTekst>
          </div>

          </div>

          {/* Liggend is rechtsonder op het scherm voor de lezer rechtsboven. */}
          {liggend && <div className="absolute -bottom-3 -right-3">{opslaanKnop}</div>}
        </div>
      </div>
    </motion.div>
  );
});

export default QuestionCard;
