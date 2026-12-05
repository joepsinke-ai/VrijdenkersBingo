import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface Props {
  onOpen: () => void;
  onDismiss: () => void;
}

/** Eenmalig verzoek boven de onderbalk, na een paar vragen. */
export default function FeedbackPrompt({ onOpen, onDismiss }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-tile border border-line/70 bg-surface py-2 pl-4 pr-1.5 shadow-float"
    >
      <p className="min-w-0 flex-1 font-serif text-[17px] font-bold leading-tight">Hoe was het gesprek?</p>
      <button
        type="button"
        onClick={onOpen}
        className="shrink-0 rounded-full bg-accent px-3.5 py-2 text-[13px] font-semibold text-on-accent transition-colors hover:bg-accent-deep"
      >
        Vertel het ons
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Niet nu"
        className="shrink-0 rounded-full p-2 text-ink-soft transition-colors hover:bg-ink/8 hover:text-ink"
      >
        <X size={18} strokeWidth={2.2} />
      </button>
    </motion.div>
  );
}
