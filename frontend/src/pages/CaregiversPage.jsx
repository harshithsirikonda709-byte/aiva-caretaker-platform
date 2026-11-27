import { useState } from 'react';
import { Clock, Mail, Phone, UserPlus, Users } from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState } from '../components';
import { useCare } from '../context/careContextInstance';
import './CaregiversPage.css';

const AVAILABILITY_VARIANT = {
  'On Duty': 'success',
  'On Shift': 'info',
  Available: 'primary',
  'Off Duty': 'neutral',
};

export function CaregiversPage() {
  const { caregivers, searchQuery } = useCare();
  const [roleType, setRoleType] = useState('All');

  const filtered = caregivers.filter((member) => {
    const matchesType = roleType === 'All' || member.type === roleType;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      member.name.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query);
    return matchesType && matchesQuery;
  });

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Care Circle Team</h2>
          <p className="page-header__subtitle">
            Family coordinators, home health nurses, and certified care aides.
          </p>
        </div>
        <div className="page-header__actions">
          <Button variant="primary" icon={UserPlus} disabled title="Backend invite endpoint pending">
            Invite Caregiver
          </Button>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-pills" role="group" aria-label="Filter team members">
          {['All', 'Family', 'Professional'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setRoleType(type)}
              className={`filter-pill ${roleType === type ? 'filter-pill--active' : ''}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No caregivers found"
          description="Adjust the team filter or search query to view CareCircle members."
        />
      ) : (
        <div className="grid-2">
          {filtered.map((member) => (
            <Card key={member.id}>
              <div className="cc-caregiver-card">
                <div className="cc-caregiver-card__top">
                  <div className="cc-caregiver-card__person">
                    <Avatar
                      name={member.name}
                      size="lg"
                      tone={member.type === 'Professional' ? 'info' : 'teal'}
                    />
                    <div>
                      <h3 className="cc-caregiver-card__name">{member.name}</h3>
                      <p className="cc-caregiver-card__role">{member.role}</p>
                    </div>
                  </div>
                  <Badge
                    variant={AVAILABILITY_VARIANT[member.availability] || 'neutral'}
                    dot
                  >
                    {member.availability}
                  </Badge>
                </div>

                <div className="cc-caregiver-card__assignments">
                  <span className="cc-caregiver-card__label">Assigned to:</span>
                  <div className="cc-caregiver-card__chips">
                    {member.assignedRecipients.map((recipient) => (
                      <Badge key={recipient} variant="neutral">
                        {recipient}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="cc-caregiver-card__footer">
                  <span>
                    <Phone size={14} aria-hidden="true" /> {member.phone}
                  </span>
                  <span>
                    <Mail size={14} aria-hidden="true" /> {member.email}
                  </span>
                  <span>
                    <Clock size={14} aria-hidden="true" /> {member.weeklyHours} hrs/wk
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
