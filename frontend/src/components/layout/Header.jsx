import { Bell, Menu, Plus, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../constants/navigation';
import { useCare } from '../../context/careContextInstance';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import './Header.css';

const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

export function Header({ onMenuToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery } = useCare();

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.path === '/dashboard'
        ? location.pathname === '/dashboard'
        : location.pathname.startsWith(item.path),
    ) || ALL_NAV_ITEMS[0];

  return (
    <header className="cc-header">
      <div className="cc-header__left">
        <button
          type="button"
          className="cc-header__menu-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="cc-header__title-wrap">
          <h1 className="cc-header__page-title">{currentNav.label}</h1>
          <span className="cc-header__page-desc">{currentNav.description}</span>
        </div>
      </div>

      <div className="cc-header__right">
        <div className="cc-header__search">
          <Search className="cc-header__search-icon" size={16} aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search recipients, meds, logs..."
            aria-label="Search CareCircle"
            className="cc-header__search-input"
          />
        </div>

        <Button
          variant="soft"
          size="sm"
          icon={Plus}
          className="cc-header__quick-btn"
          onClick={() => navigate('/dashboard/care-logs')}
        >
          Quick Log
        </Button>

        <button
          type="button"
          className="cc-header__icon-btn"
          aria-label="Notifications"
          title="2 upcoming reminders"
          onClick={() => navigate('/dashboard/medications')}
        >
          <Bell size={18} />
          <span className="cc-header__notif-dot" aria-hidden="true" />
        </button>

        <div className="cc-header__profile">
          <Avatar name="Clara Vance" size="sm" tone="teal" />
          <div className="cc-header__profile-meta">
            <span className="cc-header__profile-name">Clara Vance</span>
            <span className="cc-header__profile-role">Circle Coordinator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
