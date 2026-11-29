import { ArrowLeft, HeartPulse, ShieldCheck } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import '../../pages/AuthPage.css';

export function AuthLayout({
  title,
  subtitle,
  highlightTitle,
  highlightDesc,
  highlights = [],
  children,
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-aside__top">
          <Link to="/" className="auth-brand">
            <span className="auth-brand__icon" aria-hidden="true">
              <HeartPulse size={22} />
            </span>
            <span className="auth-brand__text">CareCircle</span>
          </Link>
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} /> Back to Home
          </Link>
        </div>

        <div className="auth-aside__body">
          <span className="auth-aside__badge">
            <ShieldCheck size={14} /> Verified Student Care Network
          </span>
          <h2 className="auth-aside__title">{highlightTitle}</h2>
          <p className="auth-aside__desc">{highlightDesc}</p>

          {highlights.length > 0 && (
            <ul className="auth-aside__list">
              {highlights.map((item) => (
                <li key={item}>
                  <span className="auth-aside__dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="auth-aside__foot">
          Trusted by 5,000+ students and families across 50+ cities.
        </p>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-bar">
          <Link to="/" className="auth-brand auth-brand--dark">
            <span className="auth-brand__icon" aria-hidden="true">
              <HeartPulse size={20} />
            </span>
            <span className="auth-brand__text">CareCircle</span>
          </Link>
          <Link to="/" className="auth-back-link auth-back-link--dark">
            <ArrowLeft size={14} /> Home
          </Link>
        </div>

        <div className="auth-card">
          <nav className="auth-tabs" aria-label="Authentication navigation">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `auth-tab ${isActive ? 'auth-tab--active' : ''}`
              }
            >
              Sign In
            </NavLink>
            <NavLink
              to="/register/student"
              className={({ isActive }) =>
                `auth-tab ${isActive ? 'auth-tab--active' : ''}`
              }
            >
              Student Sign Up
            </NavLink>
            <NavLink
              to="/register/caretaker"
              className={({ isActive }) =>
                `auth-tab ${isActive ? 'auth-tab--active' : ''}`
              }
            >
              Caretaker Sign Up
            </NavLink>
          </nav>

          <header className="auth-card__header">
            <h1 className="auth-card__title">{title}</h1>
            <p className="auth-card__subtitle">{subtitle}</p>
          </header>

          {children}
        </div>
      </main>
    </div>
  );
}
