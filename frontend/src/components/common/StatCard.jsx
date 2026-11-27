import './StatCard.css';

export function StatCard({ label, value, trend, icon: Icon, tone = 'teal' }) {
  return (
    <article className="cc-stat">
      <div className="cc-stat__top">
        <span className="cc-stat__label">{label}</span>
        {Icon && (
          <span className={`cc-stat__icon cc-stat__icon--${tone}`} aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="cc-stat__value">{value}</div>
      {trend && <p className="cc-stat__trend">{trend}</p>}
    </article>
  );
}
