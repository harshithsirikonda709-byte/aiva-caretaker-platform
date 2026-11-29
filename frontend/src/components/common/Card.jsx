import './Card.css';

export function Card({
  title,
  subtitle,
  action,
  children,
  padding = 'md',
  className = '',
}) {
  const hasHeader = title || subtitle || action;

  return (
    <section className={`cc-card cc-card--pad-${padding} ${className}`.trim()}>
      {hasHeader && (
        <header className="cc-card__header">
          <div className="cc-card__heading">
            {title && <h2 className="cc-card__title">{title}</h2>}
            {subtitle && <p className="cc-card__subtitle">{subtitle}</p>}
          </div>
          {action && <div className="cc-card__action">{action}</div>}
        </header>
      )}
      <div className="cc-card__body">{children}</div>
    </section>
  );
}
