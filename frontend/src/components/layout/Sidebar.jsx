import { NavLink } from 'react-router-dom';
import { HeartPulse, ShieldCheck, X } from 'lucide-react';
import { PRIMARY_NAV_ITEMS, SECONDARY_NAV_ITEMS } from '../../constants/navigation';
import './Sidebar.css';

export function Sidebar({ isOpen, onClose }) {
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
              {PRIMARY_NAV_ITEMS.map(renderNavLink)}
            </div>
          </div>

          <div className="cc-sidebar__group">
            <span className="cc-sidebar__group-label">Workspace</span>
            <div className="cc-sidebar__links">
              {SECONDARY_NAV_ITEMS.map(renderNavLink)}
            </div>
          </div>
        </nav>

        <div className="cc-sidebar__footer">
          <div className="cc-sidebar__status-card">
            <div className="cc-sidebar__status-head">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Frontend Ready</span>
            </div>
            <p className="cc-sidebar__status-copy">
              Axios client configured. Running with local preview data until backend APIs connect.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
