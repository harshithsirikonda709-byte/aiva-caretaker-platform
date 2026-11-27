import { useState } from 'react';
import { ClipboardList, Flag, Plus } from 'lucide-react';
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
import './CareLogsPage.css';

export function CareLogsPage() {
  const { careLogs, recipients, addCareLog, searchQuery } = useCare();
  const [category, setCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    recipientName: recipients[0]?.name || 'Eleanor Vance',
    category: 'Vitals',
    mood: 'Calm & Engaged',
    summary: '',
    flagged: false,
  });

  const filtered = careLogs.filter((log) => {
    const matchesCat = category === 'All' || log.category === category;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      log.recipientName.toLowerCase().includes(query) ||
      log.summary.toLowerCase().includes(query) ||
      log.authorName.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.summary.trim()) return;
    addCareLog(formState);
    setFormState({
      ...formState,
      summary: '',
      flagged: false,
    });
    setIsModalOpen(false);
  };

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Care Logs & Handoffs</h2>
          <p className="page-header__subtitle">
            Shared shift observations, vitals, meals, and follow-up flags.
          </p>
        </div>
        <div className="page-header__actions">
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setIsModalOpen(true)}
          >
            New Care Log
          </Button>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="filter-pills" role="group" aria-label="Filter care logs">
          {['All', 'Vitals', 'Mobility', 'Nutrition', 'General'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`filter-pill ${category === cat ? 'filter-pill--active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No care logs found"
          description="Create a new care log entry or clear the active filter."
          action={
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              Write Care Log
            </Button>
          }
        />
      ) : (
        <div className="stack-md">
          {filtered.map((log) => (
            <Card key={log.id}>
              <article className="cc-log-entry">
                <Avatar name={log.authorName} size="md" tone="slate" />
                <div className="cc-log-entry__body">
                  <div className="cc-log-entry__head">
                    <div className="cc-log-entry__badges">
                      <h3 className="cc-log-entry__recipient">
                        {log.recipientName}
                      </h3>
                      <Badge variant="primary">{log.category}</Badge>
                      {log.flagged && (
                        <Badge variant="warning">
                          <Flag size={11} aria-hidden="true" /> Follow-up
                        </Badge>
                      )}
                    </div>
                    <span className="cc-log-entry__time">{log.timestamp}</span>
                  </div>

                  <p className="cc-log-entry__summary">{log.summary}</p>

                  <div className="cc-log-entry__footer">
                    <span>Author: {log.authorName}</span>
                    <span>Observed Mood: {log.mood}</span>
                  </div>
                </div>
              </article>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Care Log Entry"
        subtitle="Record an observation for your care circle team"
      >
        <form className="stack-md" onSubmit={handleSubmit}>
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
              label="Category"
              as="select"
              value={formState.category}
              onChange={(e) =>
                setFormState({ ...formState, category: e.target.value })
              }
            >
              <option value="Vitals">Vitals</option>
              <option value="Mobility">Mobility</option>
              <option value="Nutrition">Nutrition</option>
              <option value="General">General</option>
            </Input>
          </div>
          <Input
            label="Observed Mood"
            placeholder="e.g. Rested & Cheerful"
            value={formState.mood}
            onChange={(e) => setFormState({ ...formState, mood: e.target.value })}
          />
          <Input
            label="Notes & Observations"
            as="textarea"
            required
            placeholder="Share vitals, meal intake, mobility progress, or handoff notes..."
            value={formState.summary}
            onChange={(e) =>
              setFormState({ ...formState, summary: e.target.value })
            }
          />
          <label className="cc-checkbox-row">
            <input
              type="checkbox"
              checked={formState.flagged}
              onChange={(e) =>
                setFormState({ ...formState, flagged: e.target.checked })
              }
            />
            <span>Flag for care coordinator follow-up</span>
          </label>
          <div className="cc-modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Care Log
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
