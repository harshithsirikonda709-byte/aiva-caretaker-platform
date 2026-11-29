import { useState } from 'react';
import { Check, Globe, Server } from 'lucide-react';
import { Badge, Button, Card, Input } from '../components';
import { env } from '../config/env';
import './SettingsPage.css';

export function SettingsPage() {
  const [circleName, setCircleName] = useState('Vance & Pendelton Family Circle');
  const [timezone, setTimezone] = useState('America/Los_Angeles (PT)');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Circle Settings</h2>
          <p className="page-header__subtitle">
            Manage workspace preferences and inspect the frontend API configuration.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <Card
          title="CareCircle Preferences"
          subtitle="UI-only preview settings for your care coordination group"
        >
          <form className="stack-md" onSubmit={handleSave}>
            <Input
              label="Circle Name"
              value={circleName}
              onChange={(e) => setCircleName(e.target.value)}
            />
            <Input
              label="Default Time Zone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            />
            <div className="cc-settings__actions">
              <Button type="submit" variant="primary" icon={Check}>
                {savedNotice ? 'Preferences Saved' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </Card>

        <Card
          title="Axios API Configuration"
          subtitle="Pre-configured HTTP client ready for backend integration"
          action={<Badge variant="primary">No Backend Connected</Badge>}
        >
          <div className="cc-config-list">
            <div className="cc-config-row">
              <span className="cc-config-row__label">
                <Globe size={15} aria-hidden="true" /> Base URL
              </span>
              <code className="cc-config-row__value">{env.apiBaseUrl}</code>
            </div>
            <div className="cc-config-row">
              <span className="cc-config-row__label">
                <Server size={15} aria-hidden="true" /> Request Timeout
              </span>
              <code className="cc-config-row__value">{env.apiTimeout} ms</code>
            </div>
            <p className="cc-config-note">
              Configured in <code>src/services/apiClient.js</code> with Bearer token
              injection and normalized response error handling. Update{' '}
              <code>VITE_API_BASE_URL</code> in <code>.env</code> once your backend
              is running.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
