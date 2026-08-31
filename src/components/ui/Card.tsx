import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(
          [
            'rounded-2xl',
            'border border-chess-border',
            'bg-chess-surface/80',
            'backdrop-blur-xl',
            'shadow-[0_12px_40px_rgba(0,0,0,0.18)]',
          ].join(' '),
          interactive &&
            [
              'transition-all duration-300',
              'hover:-translate-y-0.5',
              'hover:border-chess-accent/25',
              'hover:bg-chess-surface-elevated/90',
              'hover:shadow-[0_16px_50px_rgba(0,0,0,0.28)]',
            ].join(' '),
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = 'Card';