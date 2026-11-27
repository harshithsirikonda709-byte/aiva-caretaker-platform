import './Input.css';

export function Input({
  label,
  id,
  as = 'input',
  helperText,
  error,
  icon: Icon,
  className = '',
  children,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  const Control = as;

  return (
    <div className={`cc-field ${className}`.trim()}>
      {label && (
        <label className="cc-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={`cc-field__wrap ${Icon ? 'cc-field__wrap--has-icon' : ''}`}>
        {Icon && (
          <Icon className="cc-field__icon" size={16} aria-hidden="true" />
        )}
        <Control
          id={inputId}
          className={`cc-field__control ${
            as === 'textarea' ? 'cc-field__control--textarea' : ''
          } ${error ? 'cc-field__control--error' : ''}`.trim()}
          {...props}
        >
          {children}
        </Control>
      </div>
      {error ? (
        <span className="cc-field__error">{error}</span>
      ) : (
        helperText && <span className="cc-field__helper">{helperText}</span>
      )}
    </div>
  );
}
