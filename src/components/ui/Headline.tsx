import type { ElementType, ReactNode } from 'react';

export interface HeadlineLine {
  text: string;
  accent?: 'cheese' | 'flame';
}

interface HeadlineProps {
  lines: HeadlineLine[];
  as?: ElementType;
  className?: string;
  id?: string;
}

/** Two-tone editorial headline. Each line is wrapped in a mask for reveal animations. */
export const Headline = ({ lines, as: Tag = 'h2', className = 'display-l', id }: HeadlineProps) => (
  <Tag id={id} className={className}>
    {lines.map((line, i) => (
      <span key={i} className="line-mask">
        <span
          data-line
          className={`block ${line.accent === 'cheese' ? 'text-cheese' : line.accent === 'flame' ? 'text-flame' : ''}`}
        >
          {line.text}
        </span>
      </span>
    ))}
  </Tag>
);

export const Eyebrow = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => (
  <p className={`eyebrow ${className}`}>
    <span
      aria-hidden
      className="mr-2 inline-block h-[2px] w-6 translate-y-[-3px] bg-flame align-middle"
    />
    {children}
  </p>
);
