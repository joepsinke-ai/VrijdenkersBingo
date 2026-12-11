import { motion } from 'framer-motion';
import { ChevronRight, Snowflake } from 'lucide-react';
import { questionsData } from '../data/questionsData';
import { feestdagenAvailable, previewRequested, useEdition } from '../lib/edition';
import { questionTileColor } from '../lib/tileColor';
import type { Category, Edition, Question } from '../types';
import FeedbackInvite from './FeedbackInvite';
import FloatingBar from './FloatingBar';
import Footer from './Footer';
import ModusKnop from './ModusKnop';
import Wordmark from './Wordmark';

const steps = [
  { title: 'Stem af', text: 'Kies met wie je bent en wat voor gesprek je wilt.' },
  { title: 'Kies een vraag', text: 'Blader door de stapel. Duim omhoog of omlaag, en bewaar je favorieten.' },
  { title: 'Stel hem', text: 'Zet de vraag groot in beeld en laat het gesprek zijn werk doen.' },
];

const previewCategories: Category[] = ['Filosofie & Verdieping', 'Nieuw Jaar & Toekomst', 'Weekend & Reflectie'];
const festivePreviewIds = [200, 210, 215];

function previewTilesFor(edition: Edition): Question[] {
  if (edition === 'feestdagen') {
    return festivePreviewIds.flatMap((id) => questionsData.filter((q) => q.id === id));
  }
  return previewCategories.flatMap((category) => {
    const question = questionsData.find((q) => q.category === category && q.edition !== 'feestdagen');
    return question ? [question] : [];
  });
}
const previewPose = ['-rotate-6 translate-y-4', 'z-10 -translate-y-1', 'rotate-6 translate-y-4'];

interface Props {
  onStart: () => void;
  onFeedback: () => void;
}

export default function Landing({ onStart, onFeedback }: Props) {
  const edition = useEdition();
  const festive = edition === 'feestdagen';
  const previewTiles = previewTilesFor(edition);
  const showPromo = !festive && feestdagenAvailable();
  const festiveHref = `/feestdagen${previewRequested() ? '?preview=1' : ''}`;
  return (
    <div className="flex min-h-dvh flex-col">
      {/* De knop onderaan zweeft mee tot aan het eind van dit blok, dus tot boven de footer. */}
      <div className="flex-1">
        <header className="relative overflow-x-clip bg-band px-6 pt-6">
          {!festive && <ModusKnop className="absolute right-3 top-3 z-30" />}
          <div className="mx-auto flex w-full max-w-lg flex-col items-center text-center">
            <Wordmark />
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              {festive && (
                <p className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                  <Snowflake size={14} strokeWidth={2.4} aria-hidden />
                  Feestdagen-editie, open t/m 10 januari
                </p>
              )}
              <h1 className={`${festive ? 'mt-4' : 'mt-9'} font-serif text-[34px] font-bold leading-[1.06] tracking-[-0.01em] sm:text-5xl`}>
                Betere gesprekken beginnen met een goede vraag
              </h1>
              <p className="mx-auto mt-4 max-w-sm font-serif text-[17px] leading-[1.6]">
                Een kaartspel met vragen die een gesprek op gang brengen: aan tafel, in de kroeg of
                onderweg.
              </p>
            </motion.div>

            <div className="-mb-14 mt-9 flex justify-center">
              {previewTiles.map((q, i) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="-mx-2 w-36 shrink-0 sm:w-44"
                >
                  <div
                    className={`flex h-52 flex-col items-center rounded-tile p-3 text-center text-tile-ink shadow-tile sm:h-60 sm:p-4 ${questionTileColor(q, edition)} ${previewPose[i]}`}
                  >
                    <div className="flex flex-1 items-center">
                      <p className="line-clamp-5 font-serif text-[15px] font-bold leading-[1.15] sm:text-lg">{q.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onStart}
                      aria-label="Aan de slag"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-accent text-on-accent shadow-float transition-[background-color,transform] duration-200 hover:bg-accent-deep active:scale-95"
                    >
                      <ChevronRight size={20} strokeWidth={2.5} aria-hidden />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-lg px-6 pt-28">
          {showPromo && (
            <a
              href={festiveHref}
              className="mb-10 flex items-center gap-4 rounded-tile border-[1.5px] border-[#e3b04b] bg-[#12362a] p-5 text-[#f6ecd2] transition-transform active:scale-[0.99]"
            >
              <Snowflake size={28} strokeWidth={1.8} aria-hidden className="shrink-0 text-[#e3b04b]" />
              <span className="flex-1">
                <span className="block font-serif text-xl font-bold leading-[1.1]">Feestdagen-editie</span>
                <span className="mt-1 block text-sm text-[#a9c4b6]">
                  Vragen om terug te kijken, over kerst en over het nieuwe jaar. Open t/m 10 januari.
                </span>
              </span>
              <ChevronRight size={20} strokeWidth={2.4} aria-hidden className="shrink-0 text-[#e3b04b]" />
            </a>
          )}
          <ol className="flex flex-col gap-6">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="w-5 shrink-0 font-serif text-2xl font-bold leading-none text-accent">{i + 1}</span>
                <div>
                  <p className="font-serif text-2xl font-bold leading-none">{step.title}</p>
                  <p className="mt-2 font-serif text-base leading-[1.6] text-ink-soft">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {festive && (
            <a href="/" className="mt-8 block text-center text-sm font-semibold text-ink-soft underline underline-offset-4">
              Naar de gewone editie
            </a>
          )}

          <section className="mt-12 rounded-tile border border-line bg-wash p-6">
            <h2 className="font-serif text-[26px] font-bold leading-[1.1]">Ons verhaal</h2>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Wat heb je nog nooit hardop tegen iemand gezegd?
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Grote kans dat je nu al een antwoord in je hoofd hebt. En grote kans dat de mensen om je
              heen dat antwoord niet kennen.
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              We appen, liken en volgen elkaar de hele dag. Maar wanneer heb je voor het laatst iemand in
              de ogen gekeken en iets verteld wat je spannend vond?
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Daar begint verbinding: bij een goede vraag. Een vraag die prikkelt, of die je even stil
              maakt. Het gesprek dat volgt kan het begin zijn van iets nieuws. Een inzicht, een
              verrassende lach, een kant van elkaar die je nog niet kende.
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Wij zijn de vrijdenkers. Drie vrienden die elkaar al jaren kennen. Ook wij zoeken soms naar
              manieren om goede en vooral niet-standaard gesprekken te voeren. Om een laag dieper te gaan.
              Met je partner, vrienden of een nieuwe buurman.
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Daarom maakten we dit digitale kaartspel. Je trekt een kaart, stelt de vraag en luistert. En
              ja, het is digitaal. Je telefoon ligt toch al op tafel, dus laat hem dan eens een gesprek
              openen in plaats van het te stoppen.
            </p>
            <p className="mt-4 font-serif text-[17px] leading-[1.7]">
              Voor gesprekken die je bijblijven. Enjoy!
            </p>
          </section>

          <p className="mt-12 text-center font-serif text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-4xl">
            blijf vrij.
            <br />
            <span className="text-accent">blijf denken.</span>
          </p>

          <div className="mt-12">
            <FeedbackInvite
              title="Hoe bevalt het spel?"
              text="We zijn benieuwd hoe jullie gesprekken gaan en wat je mist. Een paar woorden helpt ons al verder."
              onOpen={onFeedback}
            />
          </div>
        </main>

        <FloatingBar sticky>
          <motion.button
            type="button"
            onClick={onStart}
            whileTap={{ scale: 0.98 }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-6 py-3.5 text-base font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-deep"
          >
            Aan de slag
            <ChevronRight size={18} strokeWidth={2.5} />
          </motion.button>
        </FloatingBar>
      </div>

      <Footer />
    </div>
  );
}
