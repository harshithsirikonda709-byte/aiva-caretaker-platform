import { Bell, CalendarDays, LogOut, Menu, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../constants/navigation';
import { useCare } from '../../context/careContextInstance';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import './Header.css';

const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

export function Header({ onMenuToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery } = useCare();
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.path === '/dashboard'
        ? location.pathname === '/dashboard'
        : location.pathname.startsWith(item.path),
    ) || ALL_NAV_ITEMS[0];
  const isCaretakerHome = location.pathname === '/dashboard';
  const isAdminDashboard = location.pathname === '/admin';
  const profileName = user?.name || 'CareCircle';
  const roleLabel = {
    ADMIN: 'Platform Admin',
    STUDENT: 'Student',
    CARETAKER: 'Caretaker',
  }[user?.role] || '';

  const handleLogout = () => {
    setLogoutError('');
    logout()
      .catch((error) =>
        setLogoutError(error.message || 'Unable to contact the server.'),
      )
      .finally(() => navigate('/login', { replace: true }));
  };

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
        {!isAdminDashboard && user?.role === 'CARETAKER' && (
          <>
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
              icon={isCaretakerHome ? CalendarDays : Plus}
              className="cc-header__quick-btn"
              onClick={() =>
                navigate(
                  isCaretakerHome
                    ? '/dashboard/booking-requests'
                    : '/dashboard/care-logs',
                )
              }
            >
              {isCaretakerHome ? 'Booking Requests' : 'Quick Log'}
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
          </>
        )}

        <div className="cc-header__profile">
          <Avatar
            name={profileName}
            size="sm"
            tone={isAdminDashboard ? 'info' : 'teal'}
          />
          <div className="cc-header__profile-meta">
            <span className="cc-header__profile-name">{profileName}</span>
            <span className="cc-header__profile-role">{roleLabel}</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={LogOut}
          onClick={handleLogout}
        >
          Sign out
        </Button>
      </div>
      {logoutError && <span className="sr-only" role="alert">{logoutError}</span>}
    </header>
  );
}
