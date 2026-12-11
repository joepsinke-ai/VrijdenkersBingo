import { ArrowLeft, ArrowRight, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useWeergave } from '../lib/weergave';
import type { Rating } from '../types';

interface Props {
  rating: Rating | null;
  /** Is er een vorige vraag om naar terug te gaan? */
  canPrev: boolean;
  onPrev: () => void;
  onRate: (rating: Rating) => void;
  onNext: () => void;
}

// Vier knoppen op één lijn, elk met icoon en tekst. Een gekozen oordeel is vol ingekleurd, zodat je
// ziet dat je feedback is opgeslagen. Bij liggend lezen draait de tekst mee via .oordeel-knop (zie index.css).
const knopClass = (pressed = false) =>
  `oordeel-knop flex min-h-14 min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-2xl border-[1.5px] px-0.5 text-[12px] font-semibold leading-tight transition-[transform,background-color,color,opacity] active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-surface disabled:active:scale-100 ${
    pressed ? 'border-ink bg-ink text-paper' : 'border-ink/40 bg-surface hover:bg-ink/10'
  }`;

/**
 * De knoppen onder de kaart, boven de menubalk: vorige, kan beter, mooie vraag en volgende.
 * Liggend staan ze als kolom aan de linkerrand, dat is de onderkant voor een lezer die zijn scherm kantelt.
 */
export default function KaartKnoppen({ rating, canPrev, onPrev, onRate, onNext }: Props) {
  const { liggend } = useWeergave();
  return (
    <div
      className={
        liggend
          ? 'fixed bottom-[5.5rem] left-0 top-[7.25rem] z-20 flex w-[4.5rem] flex-col items-stretch justify-center gap-2 px-2'
          : 'mx-auto flex w-full max-w-md items-stretch justify-center gap-1 pb-1 pt-1'
      }
    >
      <button type="button" onClick={onPrev} disabled={!canPrev} className={knopClass()}>
        <ArrowLeft size={18} strokeWidth={2.2} />
        Vorige
      </button>
      <button type="button" aria-pressed={rating === 'down'} onClick={() => onRate('down')} className={knopClass(rating === 'down')}>
        <ThumbsDown size={18} strokeWidth={2.2} />
        Kan beter
      </button>
      <button type="button" aria-pressed={rating === 'up'} onClick={() => onRate('up')} className={knopClass(rating === 'up')}>
        <ThumbsUp size={18} strokeWidth={2.2} />
        Mooie vraag
      </button>
      <button type="button" onClick={onNext} className={knopClass()}>
        <ArrowRight size={18} strokeWidth={2.2} />
        Volgende
      </button>
    </div>
  );
}
