import { useState } from 'react';
import { CheckCircle2, Clock, Pill, RotateCcw } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '../components';
import { useCare } from '../context/careContextInstance';
import './MedicationsPage.css';

export function MedicationsPage() {
  const { medications, toggleMedicationTaken, searchQuery } = useCare();
  const [filter, setFilter] = useState('All');

  const filtered = medications.filter((med) => {
    const matchesFilter =
      filter === 'All' ||
      (filter === 'Taken' && med.takenToday) ||
      (filter === 'Pending' && !med.takenToday);
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      med.name.toLowerCase().includes(query) ||
      med.recipientName.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Medications</h2>
          <p className="page-header__subtitle">
            Daily prescriptions, dosing schedules, and refill tracking.
          </p>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-pills" role="group" aria-label="Filter medications">
          {['All', 'Pending', 'Taken'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`filter-pill ${filter === item ? 'filter-pill--active' : ''}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="No medications match this view"
          description="Try switching filters or clearing the top search bar."
        />
      ) : (
        <div className="grid-2">
          {filtered.map((med) => (
            <Card key={med.id}>
              <div className="cc-med-card">
                <div className="cc-med-card__header">
                  <div>
                    <div className="cc-med-card__title-row">
                      <h3 className="cc-med-card__name">{med.name}</h3>
                      <Badge variant="primary">{med.dosage}</Badge>
                    </div>
                    <p className="cc-med-card__recipient">
                      For <strong>{med.recipientName}</strong> · Prescribed by{' '}
                      {med.prescriber}
                    </p>
                  </div>
                  <Badge variant={med.takenToday ? 'success' : 'warning'} dot>
                    {med.takenToday ? 'Taken Today' : 'Due'}
                  </Badge>
                </div>

                <p className="cc-med-card__instructions">{med.instructions}</p>

                <div className="cc-med-card__footer">
                  <div className="cc-med-card__meta">
                    <span>
                      <Clock size={14} aria-hidden="true" /> {med.schedule}
                    </span>
                    <span>
                      <RotateCcw size={14} aria-hidden="true" /> {med.refillsLeft}{' '}
                      refills left
                    </span>
                  </div>

                  <Button
                    variant={med.takenToday ? 'secondary' : 'primary'}
                    size="sm"
                    icon={CheckCircle2}
                    onClick={() => toggleMedicationTaken(med.id)}
                  >
                    {med.takenToday ? 'Undo' : 'Mark Taken'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
