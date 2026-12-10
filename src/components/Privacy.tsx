import { useEffect, type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import WeergaveKnop from './WeergaveKnop';
import Wordmark from './Wordmark';

/** Opent het feedbackformulier op de startpagina. */
function FormulierLink() {
  return (
    <a href="/?feedback" className="font-semibold underline underline-offset-4">
      feedbackformulier
    </a>
  );
}

function Deel({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl font-bold leading-[1.15]">{titel}</h2>
      {children}
    </section>
  );
}

const alinea = 'mt-3 font-serif text-[17px] leading-[1.7]';
const lijst = `${alinea} list-disc space-y-1 pl-5`;

export default function Privacy() {
  useEffect(() => {
    document.title = 'Privacyverklaring · De Vrijdenkers';
  }, []);

  return (
    <div className="min-h-dvh pb-16">
      <header className="relative bg-band px-6 py-6">
        <div className="absolute right-3 top-3">
          <WeergaveKnop />
        </div>
        <a href="/" className="mx-auto flex w-fit" aria-label="De Vrijdenkers, naar de startpagina">
          <Wordmark />
        </a>
      </header>

      <main className="mx-auto w-full max-w-lg px-6 pt-8">
        <a href="/" className="inline-flex items-center gap-1 py-2 text-sm font-semibold text-ink-soft">
          <ChevronLeft size={18} strokeWidth={2.4} aria-hidden />
          Terug naar het spel
        </a>
        <h1 className="mt-4 font-serif text-[34px] font-bold leading-[1.1]">Privacyverklaring</h1>
        <p className="mt-3 text-sm text-ink-soft">Laatst bijgewerkt op: woensdag 9 december 2026</p>

        <Deel titel="Wie we zijn">
          <p className={alinea}>
            De Vrijdenkers (devrijdenkers.nl) is een initiatief van drie goede vrienden. Wij zijn verantwoordelijk voor de gegevens hieronder. Vragen of verzoeken kun je met ons delen via het <FormulierLink /> op de website.
          </p>
        </Deel>

        <Deel titel="In het kort">
          <p className={alinea}>
            Je speelt dit spel zonder account. Het gaat om de vragen, deze app ondersteunt alleen bij het stellen van goede vragen. We gebruiken geen advertenties en volgen je niet op andere websites. We verzamelen alleen wat helpt om de vragen en het spel beter te maken.
          </p>
        </Deel>

        <Deel titel="Wat op je eigen toestel blijft">
          <p className={alinea}>
            Je browser onthoudt je weergave-instellingen en wat je met vragen deed, zoals bewaren en duimpjes. Dit staat in de opslag van je browser. Je wist het door de sitegegevens van www.devrijdenkers.nl in je browser te verwijderen.
          </p>
        </Deel>

        <Deel titel="Duimpjes (likes/dislikes)">
          <p className={alinea}>
            Tik je op een duim omhoog of omlaag, dan slaan we het volgende op:
          </p>
          <ul className={lijst}>
            <li>het nummer van de vraag en of je dit een goede of slechte vraag vond;</li>
            <li>je keuzes in het scherm &quot;Even afstemmen&quot; en de editie van het spel;</li>
            <li>de datum waarop je speelde (want dan weten wij welke vragen erin zaten);</li>
            <li>een willekeurig nummer voor je toestel, zodat een toestel per vraag maar één keer telt.</li>
          </ul>
          <p className={alinea}>
            We slaan geen naam, e-mailadres of tekst op. Haal je een duim weg, dan verwijderen we die. Swipen telt niet mee.
          </p>
          <p className={alinea}>
            <strong>Waarom verwerken we deze gegevens (doelbinding):</strong> om te zien welke vragen goed vallen.
          </p>
          <p className={alinea}>
            <strong>Grondslag:</strong> we doen dit vanwege ons gerechtvaardigd belang, we willen dit spel verbeteren om ieders leven ten positieve te beïnvloeden, en daar valt het verbeteren van de vragen in de app onder.
          </p>
        </Deel>

        <Deel titel="Feedback via formulier">
          <p className={alinea}>
            Verstuur je zelf nog feedback via het formulier, dan ontvangen we:
          </p>
          <ul className={lijst}>
            <li>wat je zelf invult: je ervaring, wat je miste en of je nog eens zou spelen;</li>
            <li>(optioneel) je naam of e-mailadres, maar alleen als je dat invult;</li>
            <li>met wie je speelde, het soort gesprek, de editie, waar je het formulier opende, en welke vragen je zag met je duimpjes.</li>
          </ul>
          <p className={alinea}>
            Vermeld geen gevoelige dingen over jezelf of anderen in de tekstvakken. Dit zouden bijzondere persoonsgegevens kunnen zijn, en wij hebben geen grondslag om deze te verwerken, en dit willen we ook niet.
          </p>
          <p className={alinea}>
            <strong>Waarom verwerken we deze gegevens (doelbinding):</strong> om het spel te verbeteren en, als je contactgegevens achterlaat, om je iets terug te vragen over je reactie of je feedback. In gesprek gaan met iemand die feedback geeft is nog waardevoller dan een simpele duim omhoog of naar beneden.
          </p>
          <p className={alinea}>
            <strong>Grondslag:</strong> je toestemming. Die kun je altijd intrekken via het <FormulierLink />.
          </p>
        </Deel>

        <Deel titel="Technische gegevens">
          <p className={alinea}>
            Onze websitehost (Netlify) verwerkt bij elk bezoek technische gegevens, zoals je IP-adres en browsertype. Dat is nodig om de site te tonen en te beveiligen.
          </p>
        </Deel>

        <Deel titel="Wie erbij kan">
          <p className={alinea}>
            Alleen het team van De Vrijdenkers. De site, de formulieren en de feedbackinformatie draaien bij Netlify, een Amerikaans bedrijf. Gegevens kunnen daarom buiten de Europese Unie worden verwerkt, onder de afspraken die Netlify daarvoor heeft. We verkopen niets en delen niets voor reclame.
          </p>
        </Deel>

        <Deel titel="Hoe lang we bewaren">
          <ul className={lijst}>
            <li>Duimpjes (likes/dislikes): 1 jaar</li>
            <li>Feedback: 3 jaar</li>
            <li>Contactgegevens: maximaal 6 maanden, of als we je vraag hebben afgehandeld</li>
          </ul>
        </Deel>

        <Deel titel="Jouw rechten">
          <p className={alinea}>
            Je kunt vragen om inzage, aanpassing of verwijdering van je gegevens, en bezwaar maken tegen het gebruik. Laat een reactie achter via ons <FormulierLink />.
          </p>
          <p className={alinea}>Ben je niet tevreden, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
        </Deel>
      </main>
    </div>
  );
}
