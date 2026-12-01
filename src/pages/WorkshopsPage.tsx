import { Link } from 'react-router-dom';
import { WORKSHOPS_DATA } from '../data/trinityData';

export function WorkshopsPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="section-kicker">Track 02 // Clinical &amp; Surgical Labs</div>
          <h1 className="section-display-heading section-display-heading--gold">
            Workshops
          </h1>
          <p className="section-subhead">
            Accredited hands-on simulation suites guided by senior residents and faculty of Lokmanya Tilak Municipal General Hospital.
          </p>
          <Link to="/" className="btn-ghost">
            ← Return to Dashboard
          </Link>
        </header>

        <section className="subpage-cards" aria-label="Workshops list">
          {WORKSHOPS_DATA.map((item) => (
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
