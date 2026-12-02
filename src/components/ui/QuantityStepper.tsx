import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: 'sm' | 'md';
}

export const QuantityStepper = ({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
  size = 'md',
}: QuantityStepperProps) => {
  const btn = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  return (
    <div
      className="inline-flex items-center rounded-full border border-ember"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className={`${btn} inline-flex items-center justify-center rounded-full text-cream transition hover:text-cheese disabled:opacity-30`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        <Minus size={16} />
      </button>
      <output className="min-w-8 text-center font-bold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={`${btn} inline-flex items-center justify-center rounded-full text-cream transition hover:text-cheese disabled:opacity-30`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        <Plus size={16} />
      </button>
    </div>
  );
};
