import { ChevronLeft } from 'lucide-react';
import { useEdition } from '../lib/edition';
import type { IntakeContext } from '../types';
import Tag from './Tag';

interface Props {
  context: IntakeContext;
  onChangeContext: () => void;
}

export default function TopBar({ context, onChangeContext }: Props) {
  const festive = useEdition() === 'feestdagen';
  return (
    <div className={`mx-auto flex w-full max-w-md items-center justify-between gap-3 pb-5 ${festive ? 'pt-9' : 'pt-4'}`}>
      <button
        type="button"
        onClick={onChangeContext}
        aria-label="Terug naar afstemmen"
        className="-ml-1 flex shrink-0 items-center gap-0.5 rounded-full border border-ink/30 py-1.5 pl-1.5 pr-3 text-xs font-semibold transition-colors hover:border-ink"
      >
        <ChevronLeft size={16} strokeWidth={2.3} />
        Opnieuw afstemmen
      </button>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <Tag>{context.company}</Tag>
        {context.moods.map((mood) => (
          <Tag key={mood} mood={mood}>
            {mood}
          </Tag>
        ))}
      </div>
    </div>
  );
}
