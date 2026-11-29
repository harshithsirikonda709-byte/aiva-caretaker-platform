import './Badge.css';

export function Badge({ children, variant = 'neutral', dot = false }) {
  return (
    <span className={`cc-badge cc-badge--${variant}`}>
      {dot && <span className="cc-badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
