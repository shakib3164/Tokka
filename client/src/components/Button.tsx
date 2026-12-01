import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'danger' | 'success' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg' | 'xl';

const VARIANT_CLS: Record<Variant, string> = {
  primary: 'bg-sun-gold text-ink hover:brightness-105',
  danger: 'bg-slap-red text-white hover:brightness-105',
  success: 'bg-leaf-green text-white hover:brightness-105',
  secondary: 'bg-parchment text-ink hover:bg-sand-cream',
  ghost: 'bg-transparent text-ink border-transparent shadow-none hover:bg-parchment/60',
};

const SIZE_CLS: Record<Size, string> = {
  sm: 'min-h-[44px] px-3 text-sm rounded-xl',
  md: 'min-h-[48px] px-4 text-base rounded-xl',
  lg: 'min-h-[54px] px-6 text-lg rounded-2xl',
  xl: 'min-h-[72px] px-8 text-2xl rounded-2xl',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  const shadow = variant === 'ghost' ? '' : 'border-[3px] border-ink shadow-cartoon active:translate-y-[3px] active:shadow-cartoon-pressed';
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-display font-bold cursor-pointer transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-y-0 ${shadow} ${VARIANT_CLS[variant]} ${SIZE_CLS[size]} ${className}`}
      {...rest}
    />
  );
}
