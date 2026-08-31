import React from 'react';
import { twMerge } from 'tailwind-merge';

type BadgeVariant =
  | 'default'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger';

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'border-chess-border bg-chess-surface-elevated text-chess-muted',

  accent:
    'border-chess-accent/20 bg-chess-accent/10 text-chess-accent-bright',

  success:
    'border-chess-success/20 bg-chess-success/10 text-chess-success',

  warning:
    'border-chess-warning/20 bg-chess-warning/10 text-chess-warning',

  danger:
    'border-chess-danger/20 bg-chess-danger/10 text-chess-danger',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={twMerge(
          [
            'inline-flex items-center',
            'rounded-full',
            'border',
            'px-2.5 py-1',
            'text-[11px] font-semibold uppercase tracking-[0.08em]',
          ].join(' '),
          variantClasses[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';