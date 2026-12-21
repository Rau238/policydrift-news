import React from 'react';
import { ChevronDown } from 'lucide-react';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'accent';

export function StoryBadge({
  children,
  variant = 'default',
  className = '',
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  const styles: Record<BadgeVariant, string> = {
    default: 'bg-slate-900 text-white border-transparent hover:bg-slate-800',
    secondary: 'bg-slate-100 text-slate-700 border-slate-200/80 hover:bg-slate-200/70',
    outline: 'bg-transparent text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900',
    accent: 'bg-teal-50 text-teal-800 border-teal-200/80 hover:bg-teal-100/80',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StorySeparator({
  orientation = 'horizontal',
  className = '',
}: {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={
        orientation === 'vertical'
          ? `w-px shrink-0 bg-slate-200 ${className}`
          : `h-px w-full shrink-0 bg-slate-200/80 ${className}`
      }
    />
  );
}

export function StoryAvatar({
  initials,
  className = '',
}: {
  initials: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-teal-700/20 bg-slate-900 text-xs font-semibold tracking-wider text-teal-200 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span >
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   shadcn / Radix-style Form Field Primitives (Input, Select, Textarea, Label)
   ───────────────────────────────────────────────────────────────────────────── */

export const StoryLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }
>(({ className = '', children, required, ...props }, ref) => (
  <label
    ref={ref}
    className={`text-xs font-semibold leading-none text-slate-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${className}`}
    {...props}
  >
    {children}
    {required && <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>}
  </label>
));
StoryLabel.displayName = 'StoryLabel';

export const StoryInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = '', type = 'text', ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={`flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${className}`}
    {...props}
  />
));
StoryInput.displayName = 'StoryInput';

export const StorySelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = '', children, ...props }, ref) => (
  <div className="relative w-full">
    <select
      ref={ref}
      className={`flex h-9 w-full appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-9 py-1.5 text-sm text-slate-900 shadow-xs transition-colors hover:border-slate-300 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </select>
    <ChevronDown
      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
      aria-hidden="true"
    />
  </div>
));
StorySelect.displayName = 'StorySelect';

export const StoryTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...props }, ref) => (
  <textarea
    ref={ref}
    className={`flex min-h-[88px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 ${className}`}
    {...props}
  />
));
StoryTextarea.displayName = 'StoryTextarea';

type ButtonVariant = 'default' | 'outline' | 'ghost' | 'accent';

export const StoryButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }
>(({ className = '', variant = 'default', type = 'button', ...props }, ref) => {
  const styles: Record<ButtonVariant, string> = {
    default: 'bg-slate-900 text-white hover:bg-slate-800 border-transparent',
    outline: 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900',
    ghost: 'bg-transparent text-slate-700 border-transparent hover:bg-slate-100 hover:text-slate-900',
    accent: 'bg-teal-600 text-white border-transparent hover:bg-teal-700',
  };

  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md border px-4 text-xs font-semibold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
});
StoryButton.displayName = 'StoryButton';

export function StoryField({
  label,
  htmlFor,
  description,
  error,
  required,
  children,
  className = '',
}: {
  label?: string;
  htmlFor?: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <StoryLabel htmlFor={htmlFor} required={required}>
          {label}
        </StoryLabel>
      )}
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-rose-600" role="alert">
          {error}
        </p>
      ) : description ? (
        <p className="text-[11px] text-slate-500">{description}</p>
      ) : null}
    </div>
  );
}
