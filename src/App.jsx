import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AudioControlButton from '@/components/AudioControlButton';
import { ROUTE_META, usePageMeta } from '@/hooks/usePageMeta';
import { soundManager } from '@/utils/soundManager';
import DesignSystemPage from '@/pages/DesignSystemPage';
import LandingPage from '@/pages/LandingPage';
import QuizPage from '@/pages/QuizPage';
import RulesIntroPage from '@/pages/RulesIntroPage';
import SandboxPage from '@/pages/SandboxPage';
import SimulationPage from '@/pages/SimulationPage';

const GAME_ROUTES = new Set(['/aturan', '/simulasi', '/sandbox', '/kuis']);

function RouteMetaSync() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const meta = ROUTE_META[normalizedPath] || ROUTE_META['/'];
  usePageMeta(meta);

  useEffect(() => {
    soundManager.preloadAll();

    if (GAME_ROUTES.has(normalizedPath)) {
      soundManager.enterGameMode();
    } else if (normalizedPath !== '/') {
      soundManager.enterIdleMode();
    }
    // Untuk rute '/', enterLandingMode() dipanggil LandingPage tepat setelah preload selesai
  }, [normalizedPath]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <BrowserRouter>
        <RouteMetaSync />
        <AudioControlButton />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/aturan" element={<RulesIntroPage />} />
          <Route path="/simulasi" element={<SimulationPage />} />
          <Route path="/sandbox" element={<SandboxPage />} />
          <Route path="/kuis" element={<QuizPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
