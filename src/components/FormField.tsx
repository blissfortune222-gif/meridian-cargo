import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

const base =
  'w-full rounded-lg border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-charcoal-800 placeholder:text-charcoal-400 transition-colors focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/20';

interface LabelProps {
  children: ReactNode;
  htmlFor?: string;
  required?: boolean;
}

export function Label({ children, htmlFor, required }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-navy-900">
      {children}
      {required && <span className="ml-0.5 text-gold-600">*</span>}
    </label>
  );
}

export function Input({ label, required, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; required?: boolean }) {
  return (
    <div>
      {label && <Label htmlFor={rest.id} required={required}>{label}</Label>}
      <input className={base} {...rest} />
    </div>
  );
}

export function Select({ label, required, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; required?: boolean }) {
  return (
    <div>
      {label && <Label htmlFor={rest.id} required={required}>{label}</Label>}
      <select className={base} {...rest}>
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, required, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; required?: boolean }) {
  return (
    <div>
      {label && <Label htmlFor={rest.id} required={required}>{label}</Label>}
      <textarea className={base} rows={rest.rows ?? 3} {...rest} />
    </div>
  );
}
