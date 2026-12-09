import Wordmark from './Wordmark';

export default function Footer() {
  return (
    <footer className="w-full border-t border-line bg-band px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8">
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 text-center">
        <Wordmark />
        <a href="/privacy" className="py-2 text-sm font-semibold text-ink-soft underline underline-offset-4">
          Privacyverklaring
        </a>
        <p className="text-[13px] text-ink-soft">© {new Date().getFullYear()} De Vrijdenkers</p>
      </div>
    </footer>
  );
}
