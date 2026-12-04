import { cn } from '@/lib/cn';

const VARIANT_CLASSES = {
  body: 'text-sm sm:text-base font-semibold text-slate-700 leading-relaxed font-sans',
  muted: 'text-sm font-medium text-slate-500 leading-relaxed font-sans',
  label: 'text-xs font-extrabold uppercase tracking-wider text-slate-600 font-sans',
  small: 'text-xs font-semibold text-slate-600 font-sans',
  caption: 'text-xs font-medium text-slate-400 font-sans',
  mono: 'text-sm font-bold tabular-nums text-slate-900 font-mono',
};

/**
 * Komponen teks seragam dengan dukungan varian body, muted, label, dan mono.
 */
export default function Text({ as = 'p', variant = 'body', children, className = '', ...props }) {
  const Tag = as;
  return (
    <Tag className={cn(VARIANT_CLASSES[variant] || VARIANT_CLASSES.body, className)} {...props}>
      {children}
    </Tag>
  );
}
