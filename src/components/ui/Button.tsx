import {
  forwardRef,
  type ButtonHTMLAttributes,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react';

type Variant = 'primary' | 'accent' | 'ghost' | 'dark' | 'success';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 font-sans font-bold tracking-wide select-none transition-[transform,background-color,color,box-shadow,border-color] duration-200 active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap';
const variants: Record<Variant, string> = {
  primary:
    'bg-flame text-cream hover:bg-[#ff6431] hover:shadow-[0_18px_50px_-18px_rgb(244_81_30/0.8)]',
  accent:
    'bg-cheese text-charcoal hover:bg-[#ffc457] hover:shadow-[0_18px_50px_-18px_rgb(255_181_46/0.7)]',
  ghost: 'border border-ember bg-transparent text-cream hover:border-cheese hover:text-cheese',
  dark: 'bg-espresso/70 text-cream border border-ember hover:border-cream/40',
  success: 'bg-lettuce text-charcoal',
};
const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[0.78rem] rounded-[10px]',
  md: 'h-12 px-6 text-sm rounded-[12px]',
  lg: 'h-14 px-8 text-[0.95rem] rounded-full',
};

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', extra = '') =>
  `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', className = '', icon, children, type = 'button', ...rest },
    ref,
  ) => (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest}>
      {icon}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
}

export const LinkButton = ({
  variant = 'primary',
  size = 'md',
  className = '',
  icon,
  children,
  ...rest
}: LinkButtonProps) => (
  <a className={buttonClass(variant, size, className)} {...rest}>
    {children}
    {icon}
  </a>
);

export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { label: string }
>(({ label, className = '', children, type = 'button', ...rest }, ref) => (
  <button
    ref={ref}
    type={type}
    aria-label={label}
    title={label}
    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ember text-cream transition-colors hover:border-cheese hover:text-cheese disabled:opacity-40 disabled:pointer-events-none ${className}`}
    {...rest}
  >
    {children}
  </button>
));
IconButton.displayName = 'IconButton';
