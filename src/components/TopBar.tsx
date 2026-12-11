import { Bookmark, ChevronLeft, MessageCircleHeart } from 'lucide-react';
import { useEdition } from '../lib/edition';
import WeergaveKnop from './WeergaveKnop';

interface Props {
  savedCount: number;
  onOpenSaved: () => void;
  onFeedback: () => void;
  onChangeContext: () => void;
}

const ronde = 'relative flex h-11 w-11 items-center justify-center rounded-full border border-current/30 transition-colors hover:border-current';

export default function TopBar({ savedCount, onOpenSaved, onFeedback, onChangeContext }: Props) {
  const festive = useEdition() === 'feestdagen';
  return (
    <div className={`mx-auto w-full max-w-md pb-4 ${festive ? 'pt-9' : 'pt-4'}`}>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onChangeContext}
          aria-label="Terug naar afstemmen"
          className="-ml-1 flex min-h-11 shrink-0 items-center gap-0.5 rounded-full border border-ink/30 py-1.5 pl-1.5 pr-3.5 text-sm font-semibold transition-colors hover:border-ink"
        >
          <ChevronLeft size={18} strokeWidth={2.3} />
          Opnieuw afstemmen
        </button>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onOpenSaved} aria-label="Bewaarde vragen" title="Bewaarde vragen" className={ronde}>
            <Bookmark size={18} strokeWidth={2.2} />
            {savedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-on-accent">
                {savedCount}
              </span>
            )}
          </button>
          <button type="button" onClick={onFeedback} aria-label="Geef feedback" title="Geef feedback" className={ronde}>
            <MessageCircleHeart size={18} strokeWidth={2.2} />
          </button>
          <WeergaveKnop />
        </div>
      </div>
    </div>
  );
}
