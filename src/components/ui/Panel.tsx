import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface PanelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export const Panel = React.forwardRef<HTMLDivElement, PanelProps>(
  ({ className, elevated = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(
          [
            'rounded-2xl',
            'border border-chess-border',
            'bg-chess-surface/70',
            'backdrop-blur-xl',
          ].join(' '),
          elevated &&
            [
              'bg-chess-surface-elevated/90',
              'shadow-[0_16px_50px_rgba(0,0,0,0.24)]',
            ].join(' '),
          className
        )}
        {...props}
      />
    );
  }
);

Panel.displayName = 'Panel';