import { Link } from 'react-router-dom';
import { EVENTS_DATA } from '../data/trinityData';

export function EventsPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="section-kicker">Track 01 // Competitive &amp; Cultural</div>
          <h1 className="section-display-heading section-display-heading--gold">
            Events
          </h1>
          <p className="section-subhead">
            Clinical diagnostic face-offs, parliamentary bioethics debates, fine arts salons, and grand amphitheatre nights at LTMMC Sion.
          </p>
          <Link to="/" className="btn-ghost">
            ← Return to Dashboard
          </Link>
        </header>

        <section className="subpage-cards" aria-label="Events list">
          {EVENTS_DATA.map((item) => (
            <article key={item.code} className="subpage-card">
              <div>
                <div className="subpage-card__meta">
                  {item.code} · {item.category}
                </div>
                <h2 className="subpage-card__title">{item.title}</h2>
                <p className="subpage-card__desc">{item.description}</p>
              </div>
              <div className="subpage-card__footer">
                <span>{item.venue}</span>
                <span>{item.schedule}</span>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
