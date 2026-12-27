export type WorldKey = 'home' | 'arena' | 'atlas' | 'tedx' | 'about';

export const loadHomePage = () =>
  import('../pages/HomePage').then((m) => ({ default: m.HomePage }));
export const loadEventsPage = () =>
  import('../pages/EventsPage').then((m) => ({ default: m.EventsPage }));
export const loadEventDetailPage = () =>
  import('../pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage }));
export const loadWorkshopsPage = () =>
  import('../pages/WorkshopsPage').then((m) => ({ default: m.WorkshopsPage }));
export const loadWorkshopDetailPage = () =>
  import('../pages/WorkshopDetailPage').then((m) => ({ default: m.WorkshopDetailPage }));
export const loadTedxPage = () =>
  import('../pages/TedxPage').then((m) => ({ default: m.TedxPage }));
export const loadAboutPage = () =>
  import('../pages/AboutPage').then((m) => ({ default: m.AboutPage }));
export const loadNotFoundPage = () =>
  import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }));

export function getWorldFromPath(pathname: string): WorldKey {
  if (pathname.startsWith('/events')) return 'arena';
  if (pathname.startsWith('/workshops')) return 'atlas';
  if (pathname.startsWith('/tedx')) return 'tedx';
  if (pathname.startsWith('/about')) return 'about';
  return 'home';
}

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
}

function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { connection?: NetworkInfoLike };
  const conn = nav.connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return true;
  return false;
}

const preloaded = new Set<WorldKey>();

/**
 * Selective hover/focus chunk preloading:
 * - Never eagerly downloads the heavy R3F / Three.js TEDx chunk on constrained connections.
 */
export function preloadWorld(to: string): void {
  const world = getWorldFromPath(to);
  if (preloaded.has(world)) return;

  const constrained = isConstrainedConnection();
  if (world === 'tedx' && constrained) return;
  if (constrained && world !== 'home') return;

  preloaded.add(world);
  switch (world) {
    case 'home':
      void loadHomePage();
      break;
    case 'arena':
      void loadEventsPage();
      break;
    case 'atlas':
      void loadWorkshopsPage();
      break;
    case 'tedx':
      void loadTedxPage();
      break;
    case 'about':
      void loadAboutPage();
      break;
  }
}
