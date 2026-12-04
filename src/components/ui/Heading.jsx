import { cn } from '@/lib/cn';

const HEADING_CLASSES = {
  h1: 'text-2xl sm:text-3xl font-normal tracking-normal text-slate-900 leading-tight',
  h2: 'text-xl sm:text-2xl font-normal tracking-normal text-slate-900 leading-snug',
  h3: 'text-lg sm:text-xl font-normal text-slate-900 leading-snug',
  h4: 'text-base sm:text-lg font-normal text-slate-800 leading-snug',
};

/**
 * Komponen tipografi judul menggunakan font display Dela Gothic.
 */
export default function Heading({ as = 'h2', children, className = '', ...props }) {
  const Tag = HEADING_CLASSES[as] ? as : 'h2';
  return (
    <Tag className={cn('font-display', HEADING_CLASSES[Tag], className)} {...props}>
      {children}
    </Tag>
  );
}
