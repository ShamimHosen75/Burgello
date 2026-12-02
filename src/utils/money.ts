import type { Money } from '@/types';

const grouping = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

/** Formats paisa as Bangladeshi Taka, e.g. 125000 → "৳1,250", 12550 → "৳125.50". */
export const formatMoney = (minor: Money): string => {
  if (!Number.isFinite(minor)) return '৳0';
  const sign = minor < 0 ? '−' : '';
  const abs = Math.abs(Math.round(minor));
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  const base = `${sign}৳${grouping.format(whole)}`;
  return fraction === 0 ? base : `${base}.${String(fraction).padStart(2, '0')}`;
};

/** Plain-text variant for messages (avoids the ৳ glyph rendering issues in some apps). */
export const formatMoneyText = (minor: Money): string => formatMoney(minor).replace('৳', 'BDT ');

export const toMinor = (major: number): Money => Math.round(major * 100);
