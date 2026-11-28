import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardPlus,
  HeartHandshake,
  Pill,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Badge, Button, Card, StatCard } from '../components';
import { useCare } from '../context/careContextInstance';
import { formatTimeRange } from '../utils/formatters';
import './DashboardPage.css';

const SHIFT_STATUS_VARIANT = {
  Completed: 'success',
  'In Progress': 'info',
  Scheduled: 'primary',
  Open: 'warning',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { recipients, caregivers, shifts, medications, careLogs, toggleMedicationTaken } =
    useCare();

  const takenCount = medications.filter((m) => m.takenToday).length;
  const openShiftsCount = shifts.filter((s) => s.status === 'Open').length;

  return (
    <div className="page-section">
      <div className="cc-hero-banner">
        <div className="cc-hero-banner__copy">
          <Badge variant="primary" dot>
            CareCircle Active · 3 Families Connected
          </Badge>
          <h2 className="cc-hero-banner__title">
            Coordinated daily care, clear at a glance.
          </h2>
          <p className="cc-hero-banner__desc">
            Track care shifts, medication adherence, and handoff notes across family
            members and professional caregivers in one calm workspace.
          </p>
        </div>
        <div className="cc-hero-banner__actions">
          <Button
            variant="primary"
            icon={ClipboardPlus}
            onClick={() => navigate('/dashboard/care-logs')}
          >
            Add Care Log
          </Button>
          <Button
            variant="secondary"
            icon={CalendarClock}
            onClick={() => navigate('/dashboard/schedule')}
          >
            View Schedule
          </Button>
        </div>
      </div>

      <div className="grid-stats">
        <StatCard
          label="Care Recipients"
          value={recipients.length}
          trend="2 stable · 1 needs check-in"
          icon={HeartHandshake}
          tone="teal"
        />
        <StatCard
          label="Care Circle Team"
          value={caregivers.length}
          trend="2 currently on shift"
          icon={Users}
          tone="info"
        />
        <StatCard
          label="Scheduled Shifts"
          value={shifts.length}
          trend={
            openShiftsCount > 0
              ? `${openShiftsCount} open shift needs coverage`
              : 'All upcoming shifts covered'
          }
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Medications Logged"
          value={`${takenCount}/${medications.length}`}
          trend="Today's scheduled doses"
          icon={Pill}
          tone="success"
        />
      </div>

      <div className="grid-asymmetric">
        <div className="stack-md">
          <Card
            title="Today's & Upcoming Shifts"
            subtitle="Real-time coverage across your care circle"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/schedule')}
              >
                All shifts <ArrowRight size={14} />
              </Button>
            }
          >
            <div className="cc-list">
              {shifts.map((shift) => (
                <div key={shift.id} className="cc-list-row">
                  <div className="cc-list-row__main">
                    <div className="cc-list-row__title-row">
                      <span className="cc-list-row__title">{shift.title}</span>
                      <Badge variant={SHIFT_STATUS_VARIANT[shift.status] || 'neutral'}>
                        {shift.status}
                      </Badge>
                    </div>
                    <p className="cc-list-row__meta">
                      {shift.recipientName} · {shift.date} (
                      {formatTimeRange(shift.startTime, shift.endTime)})
                    </p>
                  </div>
                  <div className="cc-list-row__aside">
                    <span className="cc-list-row__assignee">{shift.caregiverName}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Recent Care Logs"
            subtitle="Latest handoff updates, vitals, and observations"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/care-logs')}
              >
                View logs <ArrowRight size={14} />
              </Button>
            }
          >
            <div className="cc-feed">
              {careLogs.slice(0, 3).map((log) => (
                <article key={log.id} className="cc-feed__item">
                  <Avatar name={log.authorName} size="sm" tone="slate" />
                  <div className="cc-feed__content">
                    <div className="cc-feed__top">
                      <strong>{log.recipientName}</strong>
                      <Badge variant={log.flagged ? 'warning' : 'neutral'}>
                        {log.category}
                      </Badge>
                      <span className="cc-feed__time">{log.timestamp}</span>
                    </div>
                    <p className="cc-feed__summary">{log.summary}</p>
                    <span className="cc-feed__author">
                      Logged by {log.authorName} · Mood: {log.mood}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </Card>
        </div>

        <div className="stack-md">
          <Card
            title="Medication Checklist"
            subtitle="Click a dose to toggle today's completion"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/medications')}
              >
                Manage
              </Button>
            }
          >
            <div className="cc-med-list">
              {medications.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => toggleMedicationTaken(med.id)}
                  className={`cc-med-item ${med.takenToday ? 'cc-med-item--done' : ''}`}
                >
                  <span className="cc-med-item__check" aria-hidden="true">
                    <CheckCircle2 size={18} />
                  </span>
                  <div className="cc-med-item__info">
                    <span className="cc-med-item__name">
                      {med.name} <small>{med.dosage}</small>
                    </span>
                    <span className="cc-med-item__meta">
                      {med.recipientName} · {med.schedule}
                    </span>
                  </div>
                  <Badge variant={med.takenToday ? 'success' : 'neutral'}>
                    {med.takenToday ? 'Taken' : 'Pending'}
                  </Badge>
                </button>
              ))}
            </div>
          </Card>

          <Card
            title="Care Recipients"
            subtitle="Quick status overview"
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/care-recipients')}
              >
                Profiles
              </Button>
            }
          >
            <div className="cc-recipient-mini-list">
              {recipients.map((person) => (
                <div key={person.id} className="cc-recipient-mini">
                  <Avatar name={person.name} size="md" tone="teal" />
                  <div className="cc-recipient-mini__meta">
                    <div className="cc-recipient-mini__top">
                      <strong>{person.name}</strong>
                      <Badge
                        variant={person.status === 'Stable' ? 'success' : 'warning'}
                        dot
                      >
                        {person.status}
                      </Badge>
                    </div>
                    <span>{person.primaryCondition}</span>
                    <small>
                      <Activity size={12} aria-hidden="true" /> Next visit: {person.nextVisit}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
