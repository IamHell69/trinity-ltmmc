import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="section-kicker">Institutional Archive · Sion, Mumbai</div>
          <h1 className="section-display-heading section-display-heading--gold">
            About TRINITY &amp; LTMMC
          </h1>
          <p className="section-subhead">
            Six decades of municipal medical excellence paired with India’s flagship inter-collegiate medical summit.
          </p>
          <Link to="/" className="btn-gold">
            Launch 3D Chronicle on Home →
          </Link>
        </header>

        <div className="editorial-split">
          <article className="subpage-card">
            <div>
              <div className="subpage-card__meta">01 // THE FESTIVAL</div>
              <h2 className="subpage-card__title">TRINITY — LTMMC</h2>
              <p className="subpage-card__desc">
                TRINITY is the annual socio-cultural, clinical, and academic festival of Lokmanya Tilak Municipal Medical College, Sion. Uniting competitive quizzes, hands-on surgical workshops, performing arts, and TEDxLTMMC, it embodies the harmony of Mind, Craft, and Expression.
              </p>
            </div>
            <div className="subpage-card__footer">
              <span>Annual National Summit</span>
              <span>Sion, Mumbai</span>
            </div>
          </article>

          <article className="subpage-card">
            <div>
              <div className="subpage-card__meta">02 // THE INSTITUTION</div>
              <h2 className="subpage-card__title">LTMMC &amp; LTMGH (Est. 1964)</h2>
              <p className="subpage-card__desc">
                Founded in 1964, Lokmanya Tilak Municipal Medical College and General Hospital is one of India’s foremost tertiary-care teaching hospitals — acclaimed for frontline trauma protocols, high-volume clinical training, and generations of clinician-leaders.
              </p>
            </div>
            <div className="subpage-card__footer">
              <span>19°02'32"N · 72°51'43"E</span>
              <span>Est. 1964</span>
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}
