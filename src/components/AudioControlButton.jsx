import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { soundManager } from '@/utils/soundManager';
import { cn } from '@/lib/cn';

/**
 * Tombol kontrol suara (Mute / Unmute) yang selalu mencerminkan status audio sebenarnya.
 * Mode `inline` dipakai di dalam sticky header halaman game agar bebas overlap di semua ukuran layar.
 */
export default function AudioControlButton({ inline = false, className = '' }) {
  const { pathname } = useLocation();
  const [status, setStatus] = useState(() => soundManager.getStatus());

  useEffect(() => {
    const unsubscribe = soundManager.subscribe((next) => setStatus(next));
    return unsubscribe;
  }, []);

  if (!inline && pathname !== '/') {
    return null;
  }

  const isMuted = status.muted;
  const isContextRunning = status.contextState === 'running';
  const isEffectivelySilent = isMuted || !isContextRunning;

  const label = isMuted
    ? 'Nyalakan suara (Unmute)'
    : !isContextRunning
      ? 'Aktifkan musik & efek suara'
      : 'Bisukan suara (Mute)';

  return (
    <button
      type="button"
      id="audio-mute-btn"
      aria-label={label}
      aria-pressed={!isEffectivelySilent}
      data-muted={isMuted ? 'true' : 'false'}
      data-audio-active={!isEffectivelySilent ? 'true' : 'false'}
      data-context-state={status.contextState}
      data-audio-mode={status.mode}
      data-loaded-sounds={`${status.loadedCount}/${status.totalCount}`}
      onClick={() => soundManager.toggleMute()}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-2xl border-[3px] transition-all duration-100 cursor-pointer select-none shrink-0',
        'active:translate-y-[3px] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8F00]/40',
        inline ? 'w-10 h-10 rounded-xl border-2' : 'fixed top-3 right-3 sm:top-4 sm:right-4 z-40 w-11 h-11',
        isMuted
          ? 'bg-slate-100 text-slate-700 border-slate-500 shadow-[0_3px_0_#475569] active:shadow-[0_1px_0_#475569] hover:bg-slate-200'
          : !isContextRunning
            ? 'bg-[#FFF7ED] text-[#9A4D00] border-[#B45309] shadow-[0_3px_0_#B45309] active:shadow-[0_1px_0_#B45309] hover:bg-[#FFEDD5]'
            : 'bg-white text-[#2B1400] border-[#B45309] shadow-[0_3px_0_#B45309] active:shadow-[0_1px_0_#B45309] hover:bg-[#FFF7ED]',
        className
      )}
    >
      {isEffectivelySilent ? (
        <VolumeX className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Volume2 className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      )}
    </button>
  );
}
