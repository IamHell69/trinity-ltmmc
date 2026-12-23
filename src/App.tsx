import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CreatorColophon } from './components/CreatorColophon';
import { WorldThreshold } from './components/WorldThreshold';
import { getAllRoutesMetadata } from './data/routesMeta.mjs';
import {
  loadAboutPage,
  loadEventDetailPage,
  loadEventsPage,
  loadHomePage,
  loadNotFoundPage,
  loadTedxPage,
  loadWorkshopDetailPage,
  loadWorkshopsPage,
} from './utils/routeLoaders';

const HomePage = lazy(loadHomePage);
const EventsPage = lazy(loadEventsPage);
const EventDetailPage = lazy(loadEventDetailPage);
const WorkshopsPage = lazy(loadWorkshopsPage);
const WorkshopDetailPage = lazy(loadWorkshopDetailPage);
const TedxPage = lazy(loadTedxPage);
const AboutPage = lazy(loadAboutPage);
const NotFoundPage = lazy(loadNotFoundPage);

const INTRO_SESSION_KEY = 'trinity_intro_done';
let memoryIntroDone = false;

function readIntroSessionDone(): boolean {
  if (memoryIntroDone) return true;
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
  } catch {
    return memoryIntroDone;
  }
}

function writeIntroSessionDone(done: boolean): void {
  memoryIntroDone = done;
  try {
    if (typeof window === 'undefined') return;
    if (done) {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } else {
      window.sessionStorage.removeItem(INTRO_SESSION_KEY);
    }
  } catch {
    // Fallback remains memoryIntroDone when storage is restricted
  }
}

const ALL_ROUTE_META = getAllRoutesMetadata();

function AppShell() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [introCompleted, setIntroCompleted] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('skipIntro') === '1') return true;
      if (window.location.pathname !== '/') return true;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      if (readIntroSessionDone()) return true;
    }
    return false;
  });
  const [introNonce, setIntroNonce] = useState(0);

  useEffect(() => {
    if (location.pathname !== '/' && navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
    const cleanPath =
      location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : '/';
    const matched = ALL_ROUTE_META.find((r) => r.path === cleanPath);
    if (matched) {
      document.title = matched.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute('content', matched.description);
    }
  }, [location.pathname]);

  const handleCompleteIntro = () => {
    writeIntroSessionDone(true);
    setIntroCompleted(true);
  };

  const handleReplayIntro = () => {
    writeIntroSessionDone(false);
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

      <WorldThreshold />

      <Navbar visible={navVisible} onReplayIntro={handleReplayIntro} />

      <Suspense fallback={<div className="route-suspense-shell" aria-busy="true" />}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                key={introNonce}
                introCompleted={introCompleted}
                onIntroComplete={handleCompleteIntro}
              />
            }
          />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/workshops" element={<WorkshopsPage />} />
          <Route path="/workshops/:slug" element={<WorkshopDetailPage />} />
          <Route path="/tedx" element={<TedxPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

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
