import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ROUTE_META, usePageMeta } from '@/hooks/usePageMeta';
import DesignSystemPage from '@/pages/DesignSystemPage';
import LandingPage from '@/pages/LandingPage';
import QuizPage from '@/pages/QuizPage';
import RulesIntroPage from '@/pages/RulesIntroPage';
import SandboxPage from '@/pages/SandboxPage';
import SimulationPage from '@/pages/SimulationPage';

function RouteMetaSync() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const meta = ROUTE_META[normalizedPath] || ROUTE_META['/'];
  usePageMeta(meta);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <BrowserRouter>
        <RouteMetaSync />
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
