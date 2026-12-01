import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner" style={{ textAlign: 'center', paddingTop: '6rem' }}>
        <div className="section-kicker" style={{ justifyContent: 'center' }}>
          404 // FLATLINE SIGNAL
        </div>
        <h1 className="section-display-heading section-display-heading--gold">
          Chamber Not Found
        </h1>
        <p className="section-subhead" style={{ marginInline: 'auto' }}>
          The requested corridor does not exist within the LTMMC Sion archive.
        </p>
        <Link to="/" className="btn-gold">
          Return to Dashboard →
        </Link>
      </div>
    </main>
  );
}
