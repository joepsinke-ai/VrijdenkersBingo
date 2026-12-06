import { MessageCircleHeart } from 'lucide-react';

interface Props {
  title: string;
  text: string;
  onOpen: () => void;
}

/** Blok met uitleg en knop, voor de startpagina en het Bewaard-scherm. */
export default function FeedbackInvite({ title, text, onOpen }: Props) {
  return (
    <section className="rounded-tile border border-line bg-wash p-6">
      <h2 className="font-serif text-[26px] font-bold leading-[1.1]">{title}</h2>
      <p className="mt-3 font-serif text-[17px] leading-[1.6] text-ink-soft">{text}</p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-5 flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition-transform active:scale-[0.98]"
      >
        <MessageCircleHeart size={17} strokeWidth={2.2} />
        Geef feedback
      </button>
    </section>
  );
}
