import { getInitials } from '../../utils/formatters';
import './Avatar.css';

export function Avatar({ name, size = 'md', tone = 'teal' }) {
  return (
    <span
      className={`cc-avatar cc-avatar--${size} cc-avatar--${tone}`}
      aria-label={name}
      title={name}
    >
      {getInitials(name)}
    </span>
  );
}
