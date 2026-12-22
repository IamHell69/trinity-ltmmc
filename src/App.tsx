import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CreatorColophon } from './components/CreatorColophon';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { WorkshopsPage } from './pages/WorkshopsPage';
import { TedxPage } from './pages/TedxPage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

function AppShell() {
  const location = useLocation();
  const [introCompleted, setIntroCompleted] = useState<boolean>(() => {
    // Allow direct deep-links (?skipIntro=1 or non-home routes) to bypass intro cleanly
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('skipIntro') === '1') return true;
      if (window.location.pathname !== '/') return true;
    }
    return false;
  });
  const [introNonce, setIntroNonce] = useState(0);

  // Scroll to top when switching dedicated routes
  useEffect(() => {
    if (location.pathname !== '/') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  const handleReplayIntro = () => {
    setIntroCompleted(false);
    setIntroNonce((n) => n + 1);
    window.scrollTo(0, 0);
  };

  const navVisible = introCompleted || location.pathname !== '/';

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar visible={navVisible} onReplayIntro={handleReplayIntro} />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              key={introNonce}
              introCompleted={introCompleted}
              onIntroComplete={() => setIntroCompleted(true)}
            />
          }
        />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:slug" element={<EventsPage />} />
        <Route path="/workshops" element={<WorkshopsPage />} />
        <Route path="/workshops/:slug" element={<WorkshopsPage />} />
        <Route path="/tedx" element={<TedxPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <CreatorColophon visible={navVisible} />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
