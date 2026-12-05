import Wordmark from './Wordmark';

/** Getoond als iemand /feestdagen opent buiten de periode (1 december t/m 10 januari). */
export default function FeestdagenGesloten() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-5 bg-paper px-6 text-center">
      <Wordmark />
      <h1 className="font-serif text-4xl font-bold leading-[1.06] tracking-[-0.01em]">Tot volgend jaar</h1>
      <p className="font-serif text-[17px] leading-[1.6] text-ink-soft">
        De Feestdagen-editie is open van 1 december tot en met 10 januari. Tot dan kun je de gewone vragen blijven stellen.
      </p>
      <a
        href="/"
        className="rounded-full bg-accent px-6 py-3.5 text-base font-semibold text-on-accent transition-colors duration-200 hover:bg-accent-deep"
      >
        Naar de gewone editie
      </a>
    </div>
  );
}
