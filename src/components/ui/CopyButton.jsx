import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Tombol salin kode impor atau cuplikan teks dengan feedback status Tersalin.
 */
export default function CopyButton({
  text = '',
  label = 'Salin Impor',
  copiedLabel = 'Tersalin!',
  size = 'sm',
  className = '',
  ...props
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const valueStr = String(text);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(valueStr);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = valueStr;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(ok);
        if (ok) window.setTimeout(() => setCopied(false), 1800);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xl border-2 font-extrabold font-sans transition-all duration-100 cursor-pointer select-none',
        size === 'md' ? 'h-10 px-3.5 text-sm' : 'h-8 px-2.5 text-xs',
        copied
          ? 'bg-[#DCFCE7] text-[#15803D] border-[#22C55E] shadow-[0_3px_0_#15803D]'
          : 'bg-white text-[#B45309] border-[#B45309] shadow-[0_3px_0_#B45309] hover:bg-[#FFF7ED]',
        'active:translate-y-[2px] active:shadow-[0_1px_0_currentColor]',
        className
      )}
      {...props}
    >
      {copied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
