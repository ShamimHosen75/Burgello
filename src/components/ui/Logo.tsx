import { brand } from '@/config/brand';

interface LogoProps {
  variant?: 'mark' | 'badge' | 'full';
  className?: string;
}

/**
 * Supplied Burgello logo treatments. The artwork is never redrawn or recoloured:
 * `mark` = burger-B mark (background removed), `badge` = full logo on a cream
 * badge (needed because the wordmark is black), `full` = full logo for light surfaces.
 */
export const Logo = ({ variant = 'mark', className = '' }: LogoProps) => {
  if (variant === 'mark') {
    return (
      <picture>
        <source srcSet={brand.logo.mark} type="image/webp" />
        <img
          src={brand.logo.markPng}
          alt="Burgello"
          width={256}
          height={296}
          className={`h-auto ${className}`}
          decoding="async"
        />
      </picture>
    );
  }
  const img = (
    <picture className="block h-full">
      <source srcSet={brand.logo.full} type="image/webp" />
      <img
        src={brand.logo.fullPng}
        alt="Burgello"
        width={720}
        height={583}
        className="h-full w-auto"
        decoding="async"
      />
    </picture>
  );
  if (variant === 'full') return <span className={`inline-block ${className}`}>{img}</span>;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[22px] bg-cream p-4 ${className}`}
    >
      {img}
    </span>
  );
};
