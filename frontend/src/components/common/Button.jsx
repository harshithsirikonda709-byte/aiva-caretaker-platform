import './Button.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  icon: Icon,
  className = '',
  ...props
}) {
  const classes = [
    'cc-btn',
    `cc-btn--${variant}`,
    `cc-btn--${size}`,
    fullWidth ? 'cc-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {Icon && <Icon className="cc-btn__icon" size={16} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
