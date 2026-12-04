import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import DesignSystemPage from '@/pages/DesignSystemPage';
import LandingPage from '@/pages/LandingPage';
import QuizPage from '@/pages/QuizPage';
import RulesIntroPage from '@/pages/RulesIntroPage';
import SandboxPage from '@/pages/SandboxPage';
import SimulationPage from '@/pages/SimulationPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="never">
      <BrowserRouter>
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
