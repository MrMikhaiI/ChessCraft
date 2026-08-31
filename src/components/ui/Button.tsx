import React from 'react';
import { twMerge } from 'tailwind-merge';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    'bg-chess-accent',
    'text-[#061006]',
    'shadow-[0_0_24px_rgba(105,217,111,0.14)]',
    'hover:bg-chess-accent-bright',
    'hover:shadow-[0_0_30px_rgba(105,217,111,0.22)]',
  ].join(' '),

  secondary: [
    'border border-chess-border-strong',
    'bg-chess-surface-elevated',
    'text-chess-text',
    'hover:bg-chess-surface-hover',
    'hover:border-chess-accent/30',
  ].join(' '),

  ghost: [
    'text-chess-muted',
    'hover:bg-chess-surface-hover',
    'hover:text-chess-text',
  ].join(' '),

  danger: [
    'border border-chess-danger/20',
    'bg-chess-danger/10',
    'text-chess-danger',
    'hover:bg-chess-danger/15',
  ].join(' '),
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={twMerge(
          [
            'inline-flex items-center justify-center',
            'gap-2',
            'rounded-xl',
            'px-4 py-2.5',
            'text-sm font-semibold',
            'transition-all duration-200',
            'outline-none',
            'focus-visible:ring-2',
            'focus-visible:ring-chess-accent/60',
            'focus-visible:ring-offset-2',
            'focus-visible:ring-offset-chess-bg',
            'disabled:pointer-events-none',
            'disabled:cursor-not-allowed',
            'disabled:opacity-50',
          ].join(' '),
          variantClasses[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';