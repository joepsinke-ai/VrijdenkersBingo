import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ContextIntake from './components/ContextIntake';
import Landing from './components/Landing';
import TopBar from './components/TopBar';
import CardStack from './components/CardStack';
type Tab = 'deck' | 'saved';
import SavedQuestions from './components/SavedQuestions';
import FocusMode from './components/FocusMode';
import Snow from './components/Snow';
import Garland from './components/Garland';
import FeestdagenGesloten from './components/FeestdagenGesloten';
import FeedbackPrompt from './components/FeedbackPrompt';
import FeedbackSheet from './components/FeedbackSheet';
import { EditionContext, editionFromPath, feestdagenAvailable, useEdition } from './lib/edition';
import type { FeedbackSource, SeenQuestion } from './lib/feedback';
import { useInteractions } from './hooks/useInteractions';
import { useDuimpjesSync } from './hooks/useDuimpjesSync';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { IntakeContext, Question } from './types';

const edition = editionFromPath();

// Na zoveel bekeken vragen vraagt de app één keer om feedback.
const FEEDBACK_PROMPT_AFTER = 6;

function AppBody() {
  const [context, setContext] = useLocalStorage<IntakeContext | null>('vrijdenkers.context.v4', null);
  // De Feestdagen-editie begint altijd bij de landingspagina.
  const [started, setStarted] = useState(edition === 'normaal' && context !== null);
  // Keuzes van de vorige keer, zodat 'Opnieuw afstemmen' je niet alles opnieuw laat kiezen.
  const [lastContext, setLastContext] = useState<IntakeContext | null>(null);
  const [tab, setTab] = useState<Tab>('deck');
  const [focusQuestion, setFocusQuestion] = useState<Question | null>(null);
  const { store, rate, ratingOf, toggleSave, isSaved, savedIds } = useInteractions();

  // Feedback: de vragen van deze sessie (niet bewaard) en of het eenmalige verzoek al geweest is.
  const currentEdition = useEdition();
  useDuimpjesSync(store, context, currentEdition);
  const [seen, setSeen] = useState<SeenQuestion[]>([]);
  const [feedbackSource, setFeedbackSource] = useState<FeedbackSource | null>(() =>
    // /?feedback opent direct het formulier (link vanuit de privacyverklaring).
    new URLSearchParams(window.location.search).has('feedback') ? 'startpagina' : null,
  );
  const [feedbackState, setFeedbackState] = useLocalStorage('vrijdenkers.feedback.v1', { prompted: false });
  const markPrompted = () => setFeedbackState({ prompted: true });
  const showPrompt =
    started && context !== null && tab === 'deck' && !feedbackState.prompted && seen.length >= FEEDBACK_PROMPT_AFTER;

  const feedbackSheet = (
    <AnimatePresence>
      {feedbackSource && (
        <FeedbackSheet
          source={feedbackSource}
          session={{
            context: seen.length > 0 || (started && context) ? context : null,
            edition: currentEdition,
            seen,
          }}
          onClose={() => setFeedbackSource(null)}
          onSent={markPrompted}
        />
      )}
    </AnimatePresence>
  );

  if (!started) {
    return (
      <div className="min-h-dvh bg-paper">
        <Landing onStart={() => setStarted(true)} onFeedback={() => setFeedbackSource('startpagina')} />
        {feedbackSheet}
      </div>
    );
  }

  if (!context) {
    return (
      <div className="min-h-dvh bg-paper">
        <ContextIntake initial={lastContext ?? undefined} onComplete={setContext} onHome={() => setStarted(false)} />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <div className={`flex flex-1 flex-col px-5 ${tab === 'deck' ? '' : 'hidden'}`}>
        <TopBar savedCount={savedIds.length} onOpenSaved={() => setTab('saved')} onFeedback={() => setFeedbackSource('onderbalk')} onChangeContext={() => {
            setLastContext(context);
            setContext(null);
          }} />
        <CardStack
          context={context}
          interactions={store}
          rate={rate}
          ratingOf={ratingOf}
          toggleSave={toggleSave}
          isSaved={isSaved}
          onSeen={(question, result) =>
            // Teruggaan naar een vraag voegt hem niet nog een keer toe, maar werkt de keuze bij.
            setSeen((prev) =>
              prev.some((s) => s.question.id === question.id)
                ? prev.map((s) => (s.question.id === question.id ? { question, result } : s))
                : [...prev, { question, result }],
            )
          }
        />
      </div>
      <div className={`flex flex-1 flex-col px-5 ${tab === 'saved' ? '' : 'hidden'}`}>
        <SavedQuestions
          savedIds={savedIds}
          toggleSave={toggleSave}
          onFocusQuestion={setFocusQuestion}
          onBack={() => setTab('deck')}
          onFeedback={() => setFeedbackSource('bewaard')}
        />
      </div>

      {/* Feedbackverzoek: zweeft boven de knoppen onderaan de kaarten. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-3">
        <AnimatePresence>
          {showPrompt && tab === 'deck' && (
            <FeedbackPrompt
              onOpen={() => {
                markPrompted();
                setFeedbackSource('verzoek');
              }}
              onDismiss={markPrompted}
            />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {focusQuestion && (
          <FocusMode
            question={focusQuestion}
            saved={isSaved(focusQuestion.id)}
            onClose={() => setFocusQuestion(null)}
            onToggleSave={() => toggleSave(focusQuestion.id)}
          />
        )}
      </AnimatePresence>

      {feedbackSheet}
    </div>
  );
}

function App() {
  // Buiten de periode (en zonder ?preview) krijgt /feestdagen de gewone stijl met een uitleg.
  const closed = edition === 'feestdagen' && !feestdagenAvailable();
  const festive = edition === 'feestdagen' && !closed;

  useEffect(() => {
    const root = document.documentElement;
    if (festive) root.dataset.theme = 'feestdagen';
    const meta = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
    const original = meta.map((m) => m.content);
    if (festive) meta.forEach((m) => (m.content = '#12362a'));
    return () => {
      delete root.dataset.theme;
      meta.forEach((m, i) => (m.content = original[i]));
    };
  }, [festive]);

  if (closed) return <FeestdagenGesloten />;

  return (
    <EditionContext.Provider value={festive ? 'feestdagen' : 'normaal'}>
      <div className="relative">
        {festive && <Garland />}
        <AppBody />
        {festive && <Snow />}
      </div>
    </EditionContext.Provider>
  );
}

export default App;
