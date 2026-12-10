import type { ReactNode } from 'react';

/**
 * Balk die onderaan het scherm zweeft. `plain` laat de omlijsting weg, zodat er geen
 * pil-in-een-pil ontstaat als de knop zelf al een duidelijke vorm heeft.
 * Met `sticky` zweeft de balk alleen zolang het blok eromheen in beeld is en blijft daarna
 * aan het eind ervan staan (bv. boven de footer).
 */
interface Props {
  children: ReactNode;
  plain?: boolean;
  sticky?: boolean;
}

export default function FloatingBar({ children, plain = false, sticky = false }: Props) {
  return (
    <div
      className={`pointer-events-none bottom-0 z-20 flex justify-center px-5 pb-[max(1rem,env(safe-area-inset-bottom))] ${
        sticky ? 'sticky pt-8' : 'fixed inset-x-0'
      }`}
    >
      <div
        className={`pointer-events-auto flex w-full max-w-sm ${
          plain ? '' : 'rounded-full border border-line/70 bg-surface p-1.5 shadow-float'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
