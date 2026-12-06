import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEdition } from '../lib/edition';
import { useWeergave } from '../lib/weergave';
import { buildStack } from '../lib/matching';
import FocusMode from './FocusMode';
import QuestionCard, { type QuestionCardHandle } from './QuestionCard';
import type { SeenResult } from '../lib/feedback';
import type { IntakeContext, InteractionStore, Question } from '../types';

interface Props {
  context: IntakeContext;
  interactions: InteractionStore;
  like: (id: number) => void;
  dislike: (id: number) => void;
  toggleSave: (id: number) => void;
  isSaved: (id: number) => boolean;
  /** Voor de feedback: welke vragen iemand deze sessie zag. */
  onSeen: (question: Question, result: SeenResult) => void;
}

// `context` only ever changes by unmounting this component (see App.tsx's
// `!context` early return), so a single lazy-init build per mount is enough —
// no effect needed to react to context changes.
export default function CardStack({
  context,
  interactions,
  like,
  dislike,
  toggleSave,
  isSaved,
  onSeen,
}: Props) {
  const edition = useEdition();
  const { liggend } = useWeergave();
  const [queue, setQueue] = useState<Question[]>(() => buildStack(context, interactions, edition));
  // Per vraag-id, zodat een verdwijnende kaart de koppeling van de nieuwe bovenste kaart niet wist.
  const cardHandles = useRef(new Map<number, QuestionCardHandle>());
  const swipeLockRef = useRef(false);
  const [focusOpen, setFocusOpen] = useState(false);

  const top = queue[0];

  // Called by QuestionCard once its fly-out animation finishes — for both
  // drag-released and button-triggered swipes, so the rating and queue only
  // advance after the card has actually left the screen.
  const commitSwipe = (direction: 'left' | 'right') => {
    swipeLockRef.current = false;
    const swiped = queue[0];
    if (!swiped) return;
    if (queue.length <= 1) setFocusOpen(false);
    // Eerst het duimpje opslaan, daarna de kaart van de stapel halen: twee aparte stappen,
    // zodat React App niet bijwerkt terwijl CardStack nog bezig is.
    if (direction === 'right') like(swiped.id);
    else dislike(swiped.id);
    onSeen(swiped, direction === 'right' ? 'up' : 'down');
    setQueue((q) => (q[0]?.id === swiped.id ? q.slice(1) : q));
  };

  const handleButtonSwipe = (direction: 'left' | 'right') => {
    if (!top || swipeLockRef.current) return;
    const handle = cardHandles.current.get(top.id);
    if (!handle) return;
    swipeLockRef.current = true;
    handle.flyOut(direction);
  };

  const handleSkip = () => {
    if (!top || swipeLockRef.current) return;
    onSeen(top, 'skipped');
    setQueue((q) => q.slice(1));
  };

  const handleReshuffle = () => setQueue(buildStack(context, interactions, edition));

  // Toetsenbord op de laptop: pijltjes links/rechts swipen de bovenste kaart.
  // In de grote weergave regelt FocusMode de toetsen zelf.
  useEffect(() => {
    if (focusOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      // Bij 'Grotere tekst' staat de kaart op zijn kant: omlaag is wel, omhoog is niet.
      const wel = e.key === 'ArrowRight' || (liggend && e.key === 'ArrowDown');
      const niet = e.key === 'ArrowLeft' || (liggend && e.key === 'ArrowUp');
      if (!wel && !niet) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      handleButtonSwipe(wel ? 'right' : 'left');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const visible = queue.slice(0, 3);

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative mx-auto mb-4 w-full max-w-md flex-1" style={{ minHeight: 'calc(420px * var(--kaart-schaal, 1))' }}>
        <AnimatePresence mode="popLayout">
          {visible.length > 0 ? (
            visible
              .map((q, i) => (
                <QuestionCard
                  key={q.id}
                  ref={(handle) => {
                    if (handle) cardHandles.current.set(q.id, handle);
                    else cardHandles.current.delete(q.id);
                  }}
                  question={q}
                  isTop={i === 0}
                  stackDepth={i}
                  saved={isSaved(q.id)}
                  onSwipe={commitSwipe}
                  onChoose={handleButtonSwipe}
                  onSkip={handleSkip}
                  onToggleSave={() => toggleSave(q.id)}
                  onFocus={() => setFocusOpen(true)}
                />
              ))
              .reverse()
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-full flex-col items-center justify-center gap-4 rounded-tile border border-line bg-wash px-8 text-center"
            >
              <p className="font-serif text-3xl font-bold leading-[1.1]">Kaarten op!</p>
              <p className="font-serif text-base leading-[1.6] text-ink-soft">
                Jullie zijn door deze stapel heen. Begin opnieuw of stel de sfeer bij.
              </p>
              <button
                type="button"
                onClick={handleReshuffle}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-transform active:scale-[0.98]"
              >
                Nieuwe stapel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {focusOpen && top && (
          <FocusMode
            question={top}
            upcoming={queue.slice(1, 3)}
            saved={isSaved(top.id)}
            onClose={() => setFocusOpen(false)}
            onToggleSave={() => toggleSave(top.id)}
            onSwipe={commitSwipe}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
