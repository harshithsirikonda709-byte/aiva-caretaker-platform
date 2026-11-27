import { useState } from 'react';
import { CalendarClock, Check, Plus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
} from '../components';
import { useCare } from '../context/careContextInstance';
import { formatTimeRange } from '../utils/formatters';
import './SchedulePage.css';

const SHIFT_STATUS_VARIANT = {
  Completed: 'success',
  'In Progress': 'info',
  Scheduled: 'primary',
  Open: 'warning',
};

export function SchedulePage() {
  const { shifts, recipients, caregivers, addShift, claimShift, searchQuery } =
    useCare();
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    title: '',
    recipientName: recipients[0]?.name || 'Eleanor Vance',
    caregiverName: 'Open Shift',
    date: 'Tomorrow',
    startTime: '09:00 AM',
    endTime: '12:00 PM',
    category: 'Daily Living',
  });

  const filtered = shifts.filter((shift) => {
    const matchesStatus =
      statusFilter === 'All' || shift.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      shift.title.toLowerCase().includes(query) ||
      shift.recipientName.toLowerCase().includes(query) ||
      shift.caregiverName.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const handleCreate = (event) => {
    event.preventDefault();
    if (!formState.title.trim()) return;
    addShift(formState);
    setFormState({
      ...formState,
      title: '',
    });
    setIsModalOpen(false);
  };

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Shifts & Schedule</h2>
          <p className="page-header__subtitle">
            Coordinate visits, daily check-ins, and claim open care coverage.
          </p>
        </div>
        <div className="page-header__actions">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            Schedule Shift
          </Button>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-pills" role="group" aria-label="Filter shifts">
          {['All', 'In Progress', 'Scheduled', 'Open', 'Completed'].map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`filter-pill ${
                  statusFilter === status ? 'filter-pill--active' : ''
                }`}
              >
                {status}
              </button>
            ),
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No shifts in this view"
          description="Try another status filter or create a new care shift."
        />
      ) : (
        <div className="stack-md">
          {filtered.map((shift) => (
            <Card key={shift.id}>
              <div className="cc-shift-row">
                <div className="cc-shift-row__time">
                  <span className="cc-shift-row__date">{shift.date}</span>
                  <strong className="cc-shift-row__hours">
                    {formatTimeRange(shift.startTime, shift.endTime)}
                  </strong>
                </div>

                <div className="cc-shift-row__body">
                  <div className="cc-shift-row__title-line">
                    <h3 className="cc-shift-row__title">{shift.title}</h3>
                    <Badge variant={SHIFT_STATUS_VARIANT[shift.status] || 'neutral'}>
                      {shift.status}
                    </Badge>
                    <Badge variant="neutral">{shift.category}</Badge>
                  </div>
                  <p className="cc-shift-row__details">
                    Recipient: <strong>{shift.recipientName}</strong> · Assigned:{' '}
                    <strong>{shift.caregiverName}</strong>
                  </p>
                </div>

                <div className="cc-shift-row__actions">
                  {shift.status === 'Open' && (
                    <Button
                      variant="soft"
                      size="sm"
                      icon={Check}
                      onClick={() => claimShift(shift.id)}
                    >
                      Claim Shift
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule Care Shift"
        subtitle="Add a shift to the CareCircle preview calendar"
      >
        <form className="stack-md" onSubmit={handleCreate}>
          <Input
            label="Shift Title"
            placeholder="e.g. Morning Medication & Walk"
            required
            value={formState.title}
            onChange={(e) => setFormState({ ...formState, title: e.target.value })}
          />
          <div className="grid-2">
            <Input
              label="Care Recipient"
              as="select"
              value={formState.recipientName}
              onChange={(e) =>
                setFormState({ ...formState, recipientName: e.target.value })
              }
            >
              {recipients.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </Input>
            <Input
              label="Assign Caregiver"
              as="select"
              value={formState.caregiverName}
              onChange={(e) =>
                setFormState({ ...formState, caregiverName: e.target.value })
              }
            >
              <option value="Open Shift">Open Shift</option>
              {caregivers.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Input>
          </div>
          <div className="grid-3">
            <Input
              label="Day"
              value={formState.date}
              onChange={(e) => setFormState({ ...formState, date: e.target.value })}
            />
            <Input
              label="Start Time"
              value={formState.startTime}
              onChange={(e) =>
                setFormState({ ...formState, startTime: e.target.value })
              }
            />
            <Input
              label="End Time"
              value={formState.endTime}
              onChange={(e) =>
                setFormState({ ...formState, endTime: e.target.value })
              }
            />
          </div>
          <div className="cc-modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Shift
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
