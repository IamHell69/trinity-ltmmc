import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { EVENTS_DATA } from '../data/trinityData';
import { ArenaTectonics } from '../components/arena/ArenaTectonics';
import { RegistrationDrawer } from '../components/RegistrationDrawer';
import { formatInrFromPaise, useAvailability } from '../hooks/useAvailability';
import { NotFoundPage } from './NotFoundPage';
import '../styles/arena.css';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { byCode } = useAvailability();
  const idx = EVENTS_DATA.findIndex((e) => e.slug === slug);
  const [regOpen, setRegOpen] = useState(false);

  if (idx === -1) return <NotFoundPage />;

  const event = EVENTS_DATA[idx];
  const avail = byCode[event.code];
  const isFull = Boolean(avail?.is_full);
  const feeLabel = formatInrFromPaise(avail?.price_paise ?? 15000);
  const seatLabel = isFull
    ? `Event is Filled (${avail?.seat_cap ?? 100}/${avail?.seat_cap ?? 100})`
    : `${avail?.remaining_seats ?? 100} / ${avail?.seat_cap ?? 100} seats available`;
  const prevEvent = EVENTS_DATA[(idx - 1 + EVENTS_DATA.length) % EVENTS_DATA.length];
  const nextEvent = EVENTS_DATA[(idx + 1) % EVENTS_DATA.length];

  return (
    <div className="arena-root">
      <main id="main-content" className="arena-detail-shell">
        <div className="arena-detail-top">
          <Link to="/events" className="arena-detail-back">
            <ArrowLeft size={16} />
            <span>Back to The Arena</span>
          </Link>
          <span className="arena-tectonic-code">
            DISCIPLINE {event.index} / 12 · {event.category}
          </span>
        </div>

        <section className="arena-detail-hero">
          <div>
            <div className="arena-eyebrow">
              <span className="arena-eyebrow__pill">{event.division}</span>
              <span>{event.dayTag}</span>
            </div>
            <h1 className="arena-detail-title">{event.title}</h1>
            <p className="arena-hero__lead">{event.description}</p>
            <div className="arena-stage-actions" style={{ marginTop: '1.75rem' }}>
              <button
                type="button"
                className="arena-btn-primary"
                onClick={() => setRegOpen(true)}
              >
                {isFull ? 'Event is Filled · Choose Another' : `Register · ${feeLabel}`}
                <ArrowUpRight size={17} />
              </button>
              <Link to="/events" className="arena-btn-subtle">
                All Disciplines
              </Link>
            </div>
          </div>

          <div className="arena-detail-sculpture">
            <ArenaTectonics event={event} />
          </div>
        </section>

        {/* Official Alabaster Dossier Sheet */}
        <section className="arena-dossier">
          <div className="arena-dossier__specs" style={{ paddingTop: 0 }}>
            <div>
              <span className="arena-dossier__spec-lbl">Schedule</span>
              <span className="arena-dossier__spec-val">{event.schedule}</span>
            </div>
            <div>
              <span className="arena-dossier__spec-lbl">Venue</span>
              <span className="arena-dossier__spec-val">{event.venue}</span>
            </div>
            <div>
              <span className="arena-dossier__spec-lbl">Eligibility</span>
              <span className="arena-dossier__spec-val">{event.eligibility}</span>
            </div>
            <div>
              <span className="arena-dossier__spec-lbl">Entry Format</span>
              <span className="arena-dossier__spec-val">{event.teamSize}</span>
            </div>
            <div>
              <span className="arena-dossier__spec-lbl">Registration Fee &amp; Seats</span>
              <span className={`arena-dossier__spec-val ${isFull ? 'seat-badge--full' : ''}`}>
                {feeLabel} · {seatLabel}
              </span>
            </div>
            {event.deadline && (
              <div>
                <span className="arena-dossier__spec-lbl">Key Deadline</span>
                <span className="arena-dossier__spec-val" style={{ color: '#233FE8' }}>
                  {event.deadline}
                </span>
              </div>
            )}
          </div>

          <div className="arena-dossier__rules">
            <h2>Rules &amp; Regulations</h2>
            <ul>
              {event.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {event.dayOfRequirements && event.dayOfRequirements.length > 0 && (
            <div className="arena-dossier__rules">
              <h2>Day-of-Competition Requirements</h2>
              <ul>
                {event.dayOfRequirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <nav className="arena-detail-stepper" aria-label="Adjacent events">
          <Link to={`/events/${prevEvent.slug}`} className="arena-detail-back">
            <ArrowLeft size={15} />
            <span>
              {prevEvent.index} · {prevEvent.title}
            </span>
          </Link>
          <Link to={`/events/${nextEvent.slug}`} className="arena-detail-back">
            <span>
              {nextEvent.index} · {nextEvent.title}
            </span>
            <ArrowRight size={15} />
          </Link>
        </nav>
      </main>

      <RegistrationDrawer
        open={regOpen}
        onClose={() => setRegOpen(false)}
        world="arena"
        initialCode={event.code}
        options={EVENTS_DATA.map((e) => ({
          code: e.code,
          title: e.title,
          meta: e.schedule,
        }))}
      />
    </div>
  );
}
