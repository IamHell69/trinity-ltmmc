import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Activity, Calendar, Home as HomeIcon, Menu, RotateCcw, X } from 'lucide-react';
import { preloadWorld } from '../utils/routeLoaders';

interface NavbarProps {
  visible: boolean;
  onReplayIntro?: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/events' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'TEDx', to: '/tedx' },
  { label: 'About', to: '/about' },
];

export function Navbar({ visible, onReplayIntro }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasMobileOpenRef = useRef(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen && visible) {
      wasMobileOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.dispatchEvent(new CustomEvent('trinity:overlay-lock', { detail: { locked: true } }));

      const firstLink = drawerRef.current?.querySelector<HTMLElement>('a, button');
      window.setTimeout(() => firstLink?.focus(), 0);

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = prevOverflow;
        window.dispatchEvent(new CustomEvent('trinity:overlay-lock', { detail: { locked: false } }));
      };
    }

    if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false;
      menuBtnRef.current?.focus();
    }
    return undefined;
  }, [mobileOpen, visible]);

  const handleReplay = () => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    }
    onReplayIntro?.();
  };

  const isTedx = location.pathname.startsWith('/tedx');
  const isArena = location.pathname.startsWith('/events');
  const isAtlas = location.pathname.startsWith('/workshops');

  const worldClass = isTedx
    ? 'trinity-nav--tedx'
    : isArena
      ? 'trinity-nav--arena'
      : isAtlas
        ? 'trinity-nav--atlas'
        : '';

  return (
    <>
      <header
        className={`trinity-nav ${visible ? '' : 'trinity-nav--hidden'} ${worldClass}`}
      >
        <Link
          to="/"
          className="trinity-nav__brand"
          onClick={() => setMobileOpen(false)}
        >
          <span className="trinity-nav__sigil" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M2 12h4l2.5-6.5L12 19l3-10 2 3h5"
                stroke={isAtlas ? '#173C36' : isArena ? '#EEECE5' : '#f3d57a'}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>
            <span className="trinity-nav__title">TRINITY</span>
            <span className="trinity-nav__sub">LTMMC · SION</span>
          </span>
        </Link>

        <nav className="trinity-nav__links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onMouseEnter={() => preloadWorld(item.to)}
                onFocus={() => preloadWorld(item.to)}
                className={`trinity-nav__link ${active ? 'trinity-nav__link--active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="trinity-nav__actions">
          {onReplayIntro && (
            <button
              type="button"
              className="trinity-nav__replay"
              onClick={handleReplay}
              title="Replay ECG & Skull Intro"
            >
              <RotateCcw size={13} />
              <span className="trinity-nav__replay-text">Replay Intro</span>
            </button>
          )}
          <button
            ref={menuBtnRef}
            type="button"
            className="trinity-nav__menu-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {mobileOpen && visible && (
        <div
          ref={drawerRef}
          className={`trinity-mobile-drawer ${isAtlas ? 'trinity-mobile-drawer--atlas' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {onReplayIntro && (
            <button type="button" onClick={handleReplay}>
              Replay Intro
            </button>
          )}
        </div>
      )}

      {/* Persistent Phone Bottom Hotbar (Direct 1-Tap Access Without Opening Hamburger) */}
      {visible && (
        <nav
          className={`trinity-mobile-hotbar ${
            isTedx
              ? 'trinity-mobile-hotbar--tedx'
              : isArena
                ? 'trinity-mobile-hotbar--arena'
                : isAtlas
                  ? 'trinity-mobile-hotbar--atlas'
                  : 'trinity-mobile-hotbar--trinity'
          }`}
          aria-label="Quick mobile navigation"
        >
          <Link
            to="/"
            className={`trinity-hotbar__item ${location.pathname === '/' ? 'trinity-hotbar__item--active' : ''}`}
          >
            <HomeIcon size={14} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            to="/events"
            className={`trinity-hotbar__item ${isArena ? 'trinity-hotbar__item--active' : ''}`}
          >
            <Calendar size={14} aria-hidden="true" />
            <span>Events</span>
          </Link>
          <Link
            to="/workshops"
            className={`trinity-hotbar__item ${isAtlas ? 'trinity-hotbar__item--active' : ''}`}
          >
            <Activity size={14} aria-hidden="true" />
            <span>Workshops</span>
          </Link>
          <Link
            to="/tedx"
            className={`trinity-hotbar__item ${isTedx ? 'trinity-hotbar__item--active' : ''}`}
          >
            <span className="trinity-hotbar__x" aria-hidden="true">X</span>
            <span>TEDx</span>
          </Link>
        </nav>
      )}
    </>
  );
}
