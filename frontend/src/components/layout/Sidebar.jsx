import { NavLink } from 'react-router-dom';
import { HeartPulse, ShieldCheck, X } from 'lucide-react';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../constants/navigation';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

export function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const primaryItems =
    user?.role === 'STUDENT'
      ? PRIMARY_NAV_ITEMS.filter((item) =>
          ['student-dashboard', 'explore-caretakers'].includes(item.id),
        )
      : user?.role === 'CARETAKER'
        ? PRIMARY_NAV_ITEMS.filter(
            (item) =>
              !['student-dashboard', 'explore-caretakers'].includes(item.id),
          )
        : [];
  const secondaryItems =
    user?.role === 'ADMIN'
      ? SECONDARY_NAV_ITEMS.filter((item) => item.id === 'admin')
      : user?.role === 'CARETAKER'
        ? SECONDARY_NAV_ITEMS.filter((item) => item.id === 'settings')
        : [];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.id}
        to={item.path}
        end={item.path === '/dashboard'}
        onClick={onClose}
        className={({ isActive }) =>
          `cc-sidebar__link ${isActive ? 'cc-sidebar__link--active' : ''}`
        }
      >
        <Icon className="cc-sidebar__link-icon" size={18} aria-hidden="true" />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="cc-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`cc-sidebar ${isOpen ? 'cc-sidebar--open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="cc-sidebar__brand-row">
          <NavLink to="/" className="cc-sidebar__brand" onClick={onClose}>
            <span className="cc-sidebar__logo" aria-hidden="true">
              <HeartPulse size={20} />
            </span>
            <span className="cc-sidebar__brand-text">
              <strong>CareCircle</strong>
              <small>Care Coordination</small>
            </span>
          </NavLink>

          <button
            type="button"
            className="cc-sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="cc-sidebar__nav">
          <div className="cc-sidebar__group">
            <span className="cc-sidebar__group-label">Care Hub</span>
            <div className="cc-sidebar__links">
              {primaryItems.map(renderNavLink)}
            </div>
          </div>

          <div className="cc-sidebar__group">
            <span className="cc-sidebar__group-label">Workspace</span>
            <div className="cc-sidebar__links">
              {secondaryItems.map(renderNavLink)}
            </div>
          </div>
        </nav>

        <div className="cc-sidebar__footer">
          <div className="cc-sidebar__status-card">
            <div className="cc-sidebar__status-head">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>CareCircle workspace</span>
            </div>
            <p className="cc-sidebar__status-copy">
              Your care plans, people, and daily updates in one place.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
