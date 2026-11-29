import './EmptyState.css';

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="cc-empty">
      {Icon && (
        <div className="cc-empty__icon" aria-hidden="true">
          <Icon size={24} />
        </div>
      )}
      <h3 className="cc-empty__title">{title}</h3>
      {description && <p className="cc-empty__desc">{description}</p>}
      {action && <div className="cc-empty__action">{action}</div>}
    </div>
  );
}
