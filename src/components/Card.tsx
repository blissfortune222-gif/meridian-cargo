import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({ children, className = '', hover = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-navy-100 bg-white shadow-card ${
        hover ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
