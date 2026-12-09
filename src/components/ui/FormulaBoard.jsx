import Badge from '@/components/ui/Badge';
import BinaryDigit from '@/components/ui/BinaryDigit';
import { cn } from '@/lib/cn';

const PLACE_VALUES = [8, 4, 2, 1];

/**
 * Papan hitung otomatis yang menyandingkan 4 bit biner dengan rumus penjumlahan desimal.
 */
export default function FormulaBoard({
  bits = [0, 0, 0, 0],
  targetDecimal,
  status = 'default',
  onBitClick,
  showFormula = true,
  className = '',
}) {
  const normalizedBits = PLACE_VALUES.map((_, idx) => (bits[idx] ? 1 : 0));
  const terms = PLACE_VALUES.map((pv, idx) => (normalizedBits[idx] ? pv : 0));
  const total = terms.reduce((sum, val) => sum + val, 0);

  const boardStyle =
    status === 'correct'
      ? 'bg-[#F0FDF4] border-[#15803D] shadow-[0_5px_0_#15803D]'
      : status === 'wrong'
        ? 'bg-[#FEF2F2] border-[#B91C1C] shadow-[0_5px_0_#B91C1C]'
        : 'bg-white border-[#B45309] shadow-[0_5px_0_#B45309]';

  const digitState = (bit) => {
    if (status === 'correct') return 'correct';
    if (status === 'wrong') return 'wrong';
    return bit ? 'on' : 'off';
  };

  return (
    <div
      className={cn(
        'rounded-3xl border-[3px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4',
        boardStyle,
        className
      )}
    >
      {/* 4 Kotak Bit Biner (8 - 4 - 2 - 1) */}
      <div className="flex items-center justify-center gap-3 sm:gap-3.5">
        {normalizedBits.map((bit, idx) => (
          <BinaryDigit
            key={PLACE_VALUES[idx]}
            value={bit}
            placeValue={PLACE_VALUES[idx]}
            state={digitState(bit)}
            size="md"
            onClick={onBitClick ? () => onBitClick(idx) : undefined}
          />
        ))}
      </div>

      {/* Papan Rumus Hitung Otomatis */}
      {showFormula ? (
        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2 bg-[#F8FAFC] border-2 border-slate-200 rounded-2xl px-4 py-3 font-mono">
          {terms.map((term, idx) => (
            <span key={PLACE_VALUES[idx]} className="inline-flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center justify-center min-w-9 px-2 py-1 rounded-xl text-base font-extrabold tabular-nums',
                  term > 0
                    ? 'bg-[#FFF7ED] text-[#9A4D00] border-2 border-[#FF8F00]'
                    : 'text-[#64748B] border-2 border-transparent'
                )}
              >
                {term}
              </span>
              {idx < terms.length - 1 ? (
                <span className="text-slate-600 font-black">+</span>
              ) : null}
            </span>
          ))}

          <span className="text-slate-600 font-black mx-1">=</span>

          <span
            className={cn(
              'inline-flex items-center justify-center min-w-12 px-3 py-1 rounded-xl border-2 text-lg font-black tabular-nums',
              status === 'correct'
                ? 'bg-[#22C55E] text-[#2B1400] border-[#15803D]'
                : status === 'wrong'
                  ? 'bg-[#DC2626] text-white border-[#991B1B]'
                  : 'bg-[#FACC15] text-[#422006] border-[#B45309]'
            )}
          >
            {total}
          </span>

          {targetDecimal !== undefined ? (
            <Badge
              variant={total === targetDecimal ? 'success' : 'neutral'}
              size="sm"
              className="ml-1"
            >
              Target: {targetDecimal}
            </Badge>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
