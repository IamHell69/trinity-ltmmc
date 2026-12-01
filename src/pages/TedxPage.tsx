import { Link } from 'react-router-dom';
import { TEDX_DATA } from '../data/trinityData';

export function TedxPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="section-kicker">Track 03 // Independent Symposium</div>
          <h1 className="section-display-heading section-display-heading--gold">
            TEDx LTMMC
          </h1>
          <p className="section-subhead">
            Ideas worth spreading from the intersection of frontline trauma care, neuroscience, and human narrative.
          </p>
          <Link to="/" className="btn-ghost">
            ← Return to Dashboard
          </Link>
        </header>

        <section className="subpage-cards" aria-label="TEDx sessions">
          {TEDX_DATA.map((item) => (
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
