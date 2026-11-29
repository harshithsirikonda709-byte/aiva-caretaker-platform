import { useState } from 'react';
import {
  AlertCircle,
  HeartHandshake,
  MapPin,
  Phone,
  Plus,
  Stethoscope,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
} from '../components';
import { useCare } from '../context/careContextInstance';
import './CareRecipientsPage.css';

export function CareRecipientsPage() {
  const { recipients, searchQuery, addRecipient } = useCare();
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    age: '',
    relationship: '',
    primaryCondition: '',
    careLevel: 'Daily Support',
    primaryPhysician: '',
    emergencyContact: '',
    address: '',
  });

  const filtered = recipients.filter((person) => {
    const matchesStatus =
      statusFilter === 'All' || person.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      person.name.toLowerCase().includes(query) ||
      person.primaryCondition.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.name.trim()) return;
    addRecipient({
      ...formState,
      age: Number(formState.age) || 75,
    });
    setFormState({
      name: '',
      age: '',
      relationship: '',
      primaryCondition: '',
      careLevel: 'Daily Support',
      primaryPhysician: '',
      emergencyContact: '',
      address: '',
    });
    setIsModalOpen(false);
  };

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Care Recipients</h2>
          <p className="page-header__subtitle">
            Centralized care profiles, medical context, and emergency contacts.
          </p>
        </div>
        <div className="page-header__actions">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            Add Recipient
          </Button>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {['All', 'Stable', 'Needs Check-in'].map((status) => (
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
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No care recipients match your filter"
          description="Try clearing your search or add a new recipient profile to your CareCircle."
          action={
            <Button variant="secondary" onClick={() => setStatusFilter('All')}>
              Reset Filter
            </Button>
          }
        />
      ) : (
        <div className="grid-3">
          {filtered.map((person) => (
            <Card key={person.id} className="cc-recipient-card">
              <div className="cc-recipient-card__head">
                <div className="cc-recipient-card__identity">
                  <Avatar name={person.name} size="lg" tone="teal" />
                  <div>
                    <h3 className="cc-recipient-card__name">{person.name}</h3>
                    <p className="cc-recipient-card__sub">
                      {person.age} yrs · {person.relationship}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={person.status === 'Stable' ? 'success' : 'warning'}
                  dot
                >
                  {person.status}
                </Badge>
              </div>

              <div className="cc-recipient-card__tags">
                <Badge variant="primary">{person.careLevel}</Badge>
                <Badge variant="neutral">Next: {person.nextVisit}</Badge>
              </div>

              <p className="cc-recipient-card__condition">
                {person.primaryCondition}
              </p>

              <ul className="cc-recipient-card__details">
                <li>
                  <Stethoscope size={15} aria-hidden="true" />
                  <span>{person.primaryPhysician || 'Physician not listed'}</span>
                </li>
                <li>
                  <Phone size={15} aria-hidden="true" />
                  <span>{person.emergencyContact || 'No emergency contact'}</span>
                </li>
                <li>
                  <MapPin size={15} aria-hidden="true" />
                  <span>{person.address || 'Address pending'}</span>
                </li>
                <li>
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>Allergies: {person.allergies.join(', ')}</span>
                </li>
              </ul>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Care Recipient"
        subtitle="Create a profile in local preview state (connects to POST /care-recipients later)"
      >
        <form className="stack-md" onSubmit={handleSubmit}>
          <Input
            label="Full Name"
            placeholder="e.g. Robert Miller"
            required
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
          />
          <div className="grid-2">
            <Input
              label="Age"
              type="number"
              placeholder="76"
              value={formState.age}
              onChange={(e) => setFormState({ ...formState, age: e.target.value })}
            />
            <Input
              label="Relationship"
              placeholder="e.g. Father"
              value={formState.relationship}
              onChange={(e) =>
                setFormState({ ...formState, relationship: e.target.value })
              }
            />
          </div>
          <Input
            label="Primary Care Focus / Condition"
            placeholder="e.g. Post-surgery recovery & blood pressure monitoring"
            value={formState.primaryCondition}
            onChange={(e) =>
              setFormState({ ...formState, primaryCondition: e.target.value })
            }
          />
          <div className="grid-2">
            <Input
              label="Primary Physician"
              placeholder="Dr. Patel"
              value={formState.primaryPhysician}
              onChange={(e) =>
                setFormState({ ...formState, primaryPhysician: e.target.value })
              }
            />
            <Input
              label="Emergency Contact"
              placeholder="Name · Phone"
              value={formState.emergencyContact}
              onChange={(e) =>
                setFormState({ ...formState, emergencyContact: e.target.value })
              }
            />
          </div>
          <Input
            label="Home Address"
            placeholder="Street, City, State"
            value={formState.address}
            onChange={(e) =>
              setFormState({ ...formState, address: e.target.value })
            }
          />
          <div className="cc-modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Recipient
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
