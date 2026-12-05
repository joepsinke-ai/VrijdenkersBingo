import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ContextIntake from './components/ContextIntake';
import Landing from './components/Landing';
import TopBar from './components/TopBar';
import CardStack from './components/CardStack';
import BottomNav, { type Tab } from './components/BottomNav';
import SavedQuestions from './components/SavedQuestions';
import FocusMode from './components/FocusMode';
import Snow from './components/Snow';
import Garland from './components/Garland';
import FeestdagenGesloten from './components/FeestdagenGesloten';
import { EditionContext, editionFromPath, feestdagenAvailable } from './lib/edition';
import { useInteractions } from './hooks/useInteractions';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { IntakeContext, Question } from './types';

const edition = editionFromPath();

function AppBody() {
  const [context, setContext] = useLocalStorage<IntakeContext | null>('vrijdenkers.context.v4', null);
  // De Feestdagen-editie begint altijd bij de landingspagina.
  const [started, setStarted] = useState(edition === 'normaal' && context !== null);
  // Keuzes van de vorige keer, zodat 'Opnieuw afstemmen' je niet alles opnieuw laat kiezen.
  const [lastContext, setLastContext] = useState<IntakeContext | null>(null);
  const [tab, setTab] = useState<Tab>('deck');
  const [focusQuestion, setFocusQuestion] = useState<Question | null>(null);
  const { store, like, dislike, toggleSave, isSaved, savedIds } = useInteractions();

  if (!started) {
    return (
      <div className="min-h-dvh bg-paper">
        <Landing onStart={() => setStarted(true)} />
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
        <TopBar context={context} onChangeContext={() => {
            setLastContext(context);
            setContext(null);
          }} />
        <CardStack
          context={context}
          interactions={store}
          like={like}
          dislike={dislike}
          toggleSave={toggleSave}
          isSaved={isSaved}
        />
      </div>
      <div className={`flex flex-1 flex-col px-5 ${tab === 'saved' ? '' : 'hidden'}`}>
        <SavedQuestions savedIds={savedIds} toggleSave={toggleSave} onFocusQuestion={setFocusQuestion} />
      </div>

      <BottomNav active={tab} onChange={setTab} onHome={() => setStarted(false)} savedCount={savedIds.length} />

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
