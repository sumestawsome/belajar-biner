import { cn } from '@/lib/cn';

/**
 * Garis pemisah horizontal dengan opsi label di tengah.
 */
export default function Divider({ label = '', className = '' }) {
  if (!label) {
    return <hr className={cn('border-t-2 border-slate-100 my-2', className)} />;
  }
  return (
    <div className={cn('flex items-center gap-3 my-2', className)}>
      <div className="flex-1 h-0.5 bg-slate-100 rounded-full" />
      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <div className="flex-1 h-0.5 bg-slate-100 rounded-full" />
    </div>
  );
}
