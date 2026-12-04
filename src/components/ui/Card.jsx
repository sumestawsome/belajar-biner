import { cn } from '@/lib/cn';

/**
 * Kartu permukaan bersih untuk panel katalog dan konten belajar.
 */
export function Card({ children, variant = 'default', className = '', ...props }) {
  const variantClass =
    variant === 'tactile'
      ? 'bg-white border-[3px] border-[#B45309] rounded-3xl shadow-[0_5px_0_#B45309]'
      : 'bg-white border-2 border-slate-200 rounded-2xl shadow-[0_3px_0_#E2E8F0]';

  return (
    <div className={cn(variantClass, className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={cn('px-5 py-4 border-b-2 border-slate-100', className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '', ...props }) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  );
}

export default Card;
