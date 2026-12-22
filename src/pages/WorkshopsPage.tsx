import { Link } from 'react-router-dom';
import {
  SCHEDULE_DAYS,
  SUBMISSION_STANDARDS,
  WORKSHOPS_DATA,
} from '../data/trinityData';

export function WorkshopsPage() {
  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="chapter-index">Track 02 · Clinical Labs &amp; Academic Clinics</div>
          <h1 className="monumental-heading monumental-heading--gold">
            Workshops
          </h1>
          <p className="editorial-lead">
            Hands-on trauma simulation suites, surgical skill labs, The Medical Escape Room, and academic preparation clinics guided by LTMMC faculty.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/" className="btn-ghost">
              ← Return to Dashboard
            </Link>
            <Link to="/events" className="btn-gold">
              View All 12 Events &amp; Rules →
            </Link>
          </div>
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
                <ul className="workshop-highlights">
                  {item.highlights.map((hl) => (
                    <li key={hl}>{hl}</li>
                  ))}
                </ul>
              </div>
              <div className="subpage-card__footer">
                <span>{item.venue}</span>
                <span>{item.schedule}</span>
              </div>
            </article>
          ))}
        </section>

        {/* Academic Abstract & Formatting Clinic Standards */}
        <section className="schedule-section" aria-label="Abstract and presentation standards">
          <div className="chapter-index">Academic Clinic · Formatting &amp; Deadlines</div>
          <h2 className="subpage-section-heading">Submission &amp; Presentation Guidelines</h2>
          <div className="deadlines-strip" style={{ marginBottom: '2.5rem' }}>
            {SUBMISSION_STANDARDS.map((std) => (
              <div key={std.label} className="deadline-cell">
                <div className="deadline-cell__label">{std.label}</div>
                <div className="deadline-cell__value">{std.value}</div>
                <p className="deadline-cell__detail">{std.detail}</p>
              </div>
            ))}
          </div>

          <div className="schedule-grid">
            {SCHEDULE_DAYS.map((slot) => (
              <div key={slot.day} className="schedule-day-col">
                <div className="schedule-day-col__head">
                  <span className="schedule-day-col__day">{slot.day}</span>
                  <span className="schedule-day-col__date">{slot.date}</span>
                </div>
                <div className="schedule-venue-block">
                  <div className="schedule-venue-label">Auditorium &amp; PLT Sessions</div>
                  <ul className="schedule-slot-list">
                    {slot.audi.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    {slot.plt.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                    {slot.extra?.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
