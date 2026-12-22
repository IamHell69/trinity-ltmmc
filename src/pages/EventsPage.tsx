import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  EVENTS_DATA,
  SCHEDULE_DAYS,
  SUBMISSION_STANDARDS,
  type EventCategory,
} from '../data/trinityData';

const CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Quizzes',
  'Presentations',
  'Debate & Panel',
  'Interactive & MUN',
];

export function EventsPage() {
  const [selectedCat, setSelectedCat] = useState<'All' | EventCategory>('All');
  const [expandedCode, setExpandedCode] = useState<string | null>('EVT-01');

  const filteredEvents =
    selectedCat === 'All'
      ? EVENTS_DATA
      : EVENTS_DATA.filter((item) => item.category === selectedCat);

  return (
    <main id="main-content" className="subpage-shell">
      <div className="subpage-inner">
        <header className="subpage-header">
          <div className="chapter-index">Track 01 · TRINITY 2027 · 4–6 February</div>
          <h1 className="monumental-heading monumental-heading--gold">
            Events
          </h1>
          <p className="editorial-lead">
            Twelve flagship academic, clinical, research, and debate formats hosted across the LTMMC Auditorium and PLT in Sion, Mumbai.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/" className="btn-ghost">
              ← Return to Dashboard
            </Link>
            <Link to="/workshops" className="btn-gold">
              Workshops &amp; Clinics →
            </Link>
          </div>
        </header>

        {/* Key Submission & Screening Deadlines */}
        <section className="deadlines-strip" aria-label="Key submission and screening dates">
          {SUBMISSION_STANDARDS.map((std) => (
            <div key={std.label} className="deadline-cell">
              <div className="deadline-cell__label">{std.label}</div>
              <div className="deadline-cell__value">{std.value}</div>
              <p className="deadline-cell__detail">{std.detail}</p>
            </div>
          ))}
        </section>

        {/* Category Filter Tabs */}
        <div className="filter-tabs" role="tablist" aria-label="Filter events by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCat === cat}
              className={`filter-tab ${selectedCat === cat ? 'filter-tab--active' : ''}`}
              onClick={() => setSelectedCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Event Cards with Expandable Rules & Regulations */}
        <section className="events-list-grid" aria-label="Events directory">
          {filteredEvents.map((item) => {
            const isOpen = expandedCode === item.code;
            return (
              <article key={item.code} className="event-panel">
                <div className="event-panel__top">
                  <div>
                    <div className="subpage-card__meta">
                      {item.code} · {item.category} · {item.division}
                    </div>
                    <h2 className="event-panel__title">{item.title}</h2>
                    <p className="subpage-card__desc">{item.description}</p>
                  </div>

                  <div className="event-panel__specs">
                    <div>
                      <span className="spec-label">Schedule</span>
                      <span className="spec-val">{item.schedule}</span>
                    </div>
                    <div>
                      <span className="spec-label">Venue</span>
                      <span className="spec-val">{item.venue}</span>
                    </div>
                    <div>
                      <span className="spec-label">Team / Entry</span>
                      <span className="spec-val">{item.teamSize}</span>
                    </div>
                    <div>
                      <span className="spec-label">Eligibility</span>
                      <span className="spec-val">{item.eligibility}</span>
                    </div>
                    {item.deadline && (
                      <div>
                        <span className="spec-label">Deadline</span>
                        <span className="spec-val spec-val--gold">{item.deadline}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="rules-toggle-btn"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedCode(isOpen ? null : item.code)}
                >
                  <span>Rules &amp; Regulations ({item.rules.length})</span>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>

                {isOpen && (
                  <div className="rules-drawer">
                    <ul className="rules-list">
                      {item.rules.map((rule, i) => (
                        <li key={i}>{rule}</li>
                      ))}
                    </ul>

                    {item.dayOfRequirements && item.dayOfRequirements.length > 0 && (
                      <div className="rules-subblock">
                        <div className="rules-subblock__title">
                          Requirements on Day of Competition
                        </div>
                        <ul className="rules-list">
                          {item.dayOfRequirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {/* 3-Day Master Schedule */}
        <section className="schedule-section" aria-label="3-day master schedule">
          <div className="chapter-index">3-Day Master Timetable</div>
          <h2 className="subpage-section-heading">Auditorium &amp; PLT Schedule</h2>
          <div className="schedule-grid">
            {SCHEDULE_DAYS.map((slot) => (
              <div key={slot.day} className="schedule-day-col">
                <div className="schedule-day-col__head">
                  <span className="schedule-day-col__day">{slot.day}</span>
                  <span className="schedule-day-col__date">{slot.date}</span>
                </div>

                <div className="schedule-venue-block">
                  <div className="schedule-venue-label">Auditorium</div>
                  <ul className="schedule-slot-list">
                    {slot.audi.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="schedule-venue-block">
                  <div className="schedule-venue-label">PLT</div>
                  <ul className="schedule-slot-list">
                    {slot.plt.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>

                {slot.extra && slot.extra.length > 0 && (
                  <div className="schedule-venue-block">
                    <div className="schedule-venue-label">Exhibition Venue</div>
                    <ul className="schedule-slot-list">
                      {slot.extra.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
