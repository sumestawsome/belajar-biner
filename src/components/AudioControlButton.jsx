import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { soundManager } from '@/utils/soundManager';
import { cn } from '@/lib/cn';

/**
 * Tombol kontrol Mute / Unmute melayang dengan ikon speaker yang menyimpan status ke localStorage.
 * Menyesuaikan sudut aman agar tidak menabrak header, kartu, atau tombol navigasi di desktop & HP.
 */
export default function AudioControlButton() {
  const { pathname } = useLocation();
  const [status, setStatus] = useState(() => soundManager.getStatus());

  useEffect(() => {
    const unsubscribe = soundManager.subscribe((next) => setStatus(next));
    return unsubscribe;
  }, []);

  if (pathname === '/design-system') {
    return null;
  }

  const isLanding = pathname === '/';
  const isMuted = status.muted;

  return (
    <button
      type="button"
      id="audio-mute-btn"
      aria-label={isMuted ? 'Nyalakan suara (Unmute)' : 'Bisukan suara (Mute)'}
      aria-pressed={isMuted}
      data-muted={isMuted ? 'true' : 'false'}
      data-audio-mode={status.mode}
      data-loaded-sounds={`${status.loadedCount}/${status.totalCount}`}
      onClick={() => soundManager.toggleMute()}
      title={isMuted ? 'Suara Dibisukan — Klik untuk nyalakan' : 'Suara Aktif — Klik untuk bisukan'}
      className={cn(
        'fixed z-40 inline-flex items-center justify-center w-11 h-11 rounded-2xl border-[3px] transition-all duration-100 cursor-pointer select-none',
        'active:translate-y-[3px]',
        isLanding
          ? 'top-3 right-3 sm:top-4 sm:right-4'
          : 'bottom-4 left-4 sm:bottom-5 sm:left-5',
        isMuted
          ? 'bg-slate-100 text-slate-600 border-slate-400 shadow-[0_4px_0_#64748B] active:shadow-[0_1px_0_#64748B] hover:bg-slate-200'
          : 'bg-white text-[#B45309] border-[#B45309] shadow-[0_4px_0_#B45309] active:shadow-[0_1px_0_#B45309] hover:bg-[#FFF7ED]'
      )}
    >
      {isMuted ? (
        <VolumeX className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Volume2 className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
      )}
    </button>
  );
}
