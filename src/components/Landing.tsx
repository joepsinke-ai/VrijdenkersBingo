import { motion } from 'framer-motion';
import { ChevronRight, Snowflake } from 'lucide-react';
import { questionsData } from '../data/questionsData';
import { feestdagenAvailable, previewRequested, useEdition } from '../lib/edition';
import { questionTileColor } from '../lib/tileColor';
import type { Edition, Question } from '../types';
import FeedbackInvite from './FeedbackInvite';
import FloatingBar from './FloatingBar';
import Footer from './Footer';
import ModusKnop from './ModusKnop';
import Wordmark from './Wordmark';

// Drie voorbeeldvragen met variatie: eentje over jezelf, eentje over de ander en eentje luchtig over het gezelschap.
// De tegelkleur volgt de categorie (gewone editie) of de stemming (Feestdagen), dus kies drie verschillende.
const previewIds = [48, 114, 53];
const festivePreviewIds = [201, 222, 73];

function previewTilesFor(edition: Edition): Question[] {
  const ids = edition === 'feestdagen' ? festivePreviewIds : previewIds;
  return ids.flatMap((id) => questionsData.filter((q) => q.id === id));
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
                Mooie gesprekken beginnen met een goede vraag
              </h1>
              <p className="mx-auto mt-4 max-w-sm font-serif text-[17px] leading-[1.6]">
                Aan tafel, in de kroeg of onderweg: trek een kaart, stel de vraag en luister.
              </p>
            </motion.div>

            <div className="-mb-14 mt-9 flex justify-center">
              {previewTiles.map((q, i) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="-mx-1 w-[8.25rem] shrink-0 sm:-mx-2 sm:w-44"
                >
                  <div
                    className={`flex h-52 flex-col items-center rounded-tile p-3 text-center text-tile-ink shadow-tile sm:h-60 sm:p-4 ${questionTileColor(q, edition)} ${previewPose[i]}`}
                  >
                    <div className="flex flex-1 items-center">
                      <p className="line-clamp-6 font-serif text-[15px] font-bold leading-[1.15] sm:text-lg">{q.text}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-lg px-6 pt-28">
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

          {showPromo && (
            <a
              href={festiveHref}
              className="mt-12 flex items-center gap-4 rounded-tile border-[1.5px] border-[#e3b04b] bg-[#12362a] p-5 text-[#f6ecd2] transition-transform active:scale-[0.99]"
            >
              <Snowflake size={28} strokeWidth={1.8} aria-hidden className="shrink-0 text-[#e3b04b]" />
              <span className="flex-1">
                <span className="block font-serif text-xl font-bold leading-[1.1]">Feestdagen-editie</span>
                <span className="mt-1 block text-sm text-[#a9c4b6]">
                  Vragen om terug en vooruit te kijken. Open t/m 10 januari.
                </span>
              </span>
              <ChevronRight size={20} strokeWidth={2.4} aria-hidden className="shrink-0 text-[#e3b04b]" />
            </a>
          )}

          {festive && (
            <a href="/" className="mt-12 block text-center text-sm font-semibold text-ink-soft underline underline-offset-4">
              Naar de gewone editie
            </a>
          )}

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
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-8 py-[18px] text-lg font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-deep"
          >
            Aan de slag
            <ChevronRight size={22} strokeWidth={2.5} />
          </motion.button>
        </FloatingBar>
      </div>

      <Footer />
    </div>
  );
}
