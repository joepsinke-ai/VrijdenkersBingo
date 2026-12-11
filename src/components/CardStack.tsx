import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEdition } from '../lib/edition';
import { useWeergave } from '../lib/weergave';
import { buildStack } from '../lib/matching';
import FocusMode from './FocusMode';
import KaartKnoppen from './KaartKnoppen';
import QuestionCard, { type Beweging, type QuestionCardHandle } from './QuestionCard';
import type { SeenResult } from '../lib/feedback';
import type { IntakeContext, InteractionStore, Question, Rating } from '../types';

interface Props {
  context: IntakeContext;
  interactions: InteractionStore;
  rate: (id: number, rating: Rating) => void;
  ratingOf: (id: number) => Rating | null;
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
  rate,
  ratingOf,
  toggleSave,
  isSaved,
  onSeen,
}: Props) {
  const edition = useEdition();
  const { liggend } = useWeergave();
  const [queue, setQueue] = useState<Question[]>(() => buildStack(context, interactions, edition));
  // Vragen die je al voorbij bent, de laatste achteraan: daarmee kun je terug naar de vorige vraag.
  const [history, setHistory] = useState<Question[]>([]);
  // De vraag die net met 'Vorige' is teruggehaald, zodat die meteen op de stapel ligt zonder invaden.
  const [terugId, setTerugId] = useState<number | null>(null);
  // Per vraag-id, zodat een verdwijnende kaart de koppeling van de nieuwe bovenste kaart niet wist.
  const cardHandles = useRef(new Map<number, QuestionCardHandle>());
  const swipeLockRef = useRef(false);
  const [focusOpen, setFocusOpen] = useState(false);

  const top = queue[0];

  // Swipen naar links (of de pijl naar rechts) gaat naar de volgende vraag, swipen naar rechts
  // (of de pijl naar links) terug naar de vorige. Feedback geef je los daarvan met "Mooie vraag"
  // en "Kan beter". Wordt aangeroepen als de wegvlieg-animatie klaar is.
  const goNext = () => {
    const current = queue[0];
    if (!current) return;
    if (queue.length <= 1) setFocusOpen(false);
    onSeen(current, ratingOf(current.id) ?? 'none');
    setHistory((h) => [...h, current]);
    setTerugId(null);
    setQueue((q) => (q[0]?.id === current.id ? q.slice(1) : q));
  };

  const goBack = () => {
    const previous = history[history.length - 1];
    const current = queue[0];
    if (!previous) return;
    if (current) onSeen(current, ratingOf(current.id) ?? 'none');
    setHistory((h) => h.slice(0, -1));
    setTerugId(previous.id);
    setQueue((q) => (q[0]?.id === previous.id ? q : [previous, ...q]));
  };

  const commitSwipe = (beweging: Beweging) => {
    swipeLockRef.current = false;
    if (beweging === 'prev') goBack();
    else goNext();
  };

  const canGoBack = history.length > 0;

  // `direction` is de kant waarheen de kaart vliegt.
  const swipeTop = (direction: 'left' | 'right', beweging: Beweging) => {
    if (!top || swipeLockRef.current) return;
    if (beweging === 'prev' && !canGoBack) return;
    const handle = cardHandles.current.get(top.id);
    if (!handle) return;
    swipeLockRef.current = true;
    handle.flyOut(direction, beweging);
  };

  const handleSkip = () => {
    if (!top || swipeLockRef.current) return;
    goNext();
  };

  const handlePrevious = () => {
    if (!top || swipeLockRef.current) return;
    goBack();
  };

  const handleReshuffle = () => {
    setHistory([]);
    setTerugId(null);
    setQueue(buildStack(context, interactions, edition));
  };

  // Toetsenbord op de laptop: pijl rechts gaat naar de volgende vraag, pijl links terug.
  // In de grote weergave regelt FocusMode de toetsen zelf.
  useEffect(() => {
    if (focusOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      // Bij 'Grotere tekst' staat de kaart op zijn kant: omlaag is volgende, omhoog is vorige.
      const volgende = e.key === 'ArrowRight' || (liggend && e.key === 'ArrowDown');
      const vorige = e.key === 'ArrowLeft' || (liggend && e.key === 'ArrowUp');
      if (!volgende && !vorige) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      // Met de toetsen vliegt de kaart de kant op van de pijl: rechts is verder, links is terug.
      swipeTop(volgende ? 'right' : 'left', volgende ? 'next' : 'prev');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const visible = queue.slice(0, 3);

  return (
    <div className={`flex flex-1 flex-col ${liggend ? 'pl-[4.5rem]' : ''}`}>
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
                  komtTerug={i === 0 && q.id === terugId}
                  saved={isSaved(q.id)}
                  onSwipe={commitSwipe}
                  canPrev={canGoBack}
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

      {top && (
        <KaartKnoppen
          rating={ratingOf(top.id)}
          canPrev={canGoBack}
          onPrev={handlePrevious}
          onRate={(rating) => rate(top.id, rating)}
          onNext={handleSkip}
        />
      )}

      <AnimatePresence>
        {focusOpen && top && (
          <FocusMode
            question={top}
            upcoming={queue.slice(1, 3)}
            saved={isSaved(top.id)}
            onClose={() => setFocusOpen(false)}
            onToggleSave={() => toggleSave(top.id)}
            canPrev={canGoBack}
            terugId={terugId}
            onSwipe={commitSwipe}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
