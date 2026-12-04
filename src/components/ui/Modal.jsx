import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/cn';

/**
 * Pop-up / Modal terpusat bergaya Rounded Neo-Brutalism dengan overlay gelap transparan.
 */
export default function Modal({
  open = false,
  onClose,
  titleId = 'modal-title',
  children,
  className = '',
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
          onClick={(event) => {
            if (event.target === event.currentTarget && onClose) {
              onClose();
            }
          }}
        >
          <motion.div
            key="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ scale: 0.88, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
            exit={{ scale: 0.94, opacity: 0, y: 8, transition: { duration: 0.12 } }}
            className={cn(
              'w-full max-w-md rounded-3xl border-[3px] border-[#15803D] bg-white p-6 shadow-[0_7px_0_#15803D] text-center',
              className
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
