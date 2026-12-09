import { Moon, Sun } from 'lucide-react';
import { useWeergave } from '../lib/weergave';

/** Wisselt tussen licht en donker. Het icoon toont waar je naartoe schakelt. */
export default function ModusKnop({ className = '' }: { className?: string }) {
  const { donker, setDonker } = useWeergave();
  const Icoon = donker ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setDonker(!donker)}
      aria-label={donker ? 'Schakel naar lichte weergave' : 'Schakel naar donkere weergave'}
      className={`flex h-11 w-11 items-center justify-center rounded-full border border-current/30 transition-colors hover:border-current ${className}`}
    >
      <Icoon size={20} strokeWidth={2} aria-hidden />
    </button>
  );
}
