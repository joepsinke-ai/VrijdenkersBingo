import { ChevronLeft } from 'lucide-react';
import { useEdition } from '../lib/edition';
import WeergaveKnop from './WeergaveKnop';

interface Props {
  onChangeContext: () => void;
}

export default function TopBar({ onChangeContext }: Props) {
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
        <WeergaveKnop />
      </div>
    </div>
  );
}
