import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import './Input.css';
import './PasswordInput.css';

export function PasswordInput({
  label,
  id,
  error,
  helperText,
  placeholder = 'Enter your password',
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`cc-field ${className}`.trim()}>
      {label && (
        <label className="cc-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="cc-field__wrap cc-field__wrap--has-icon cc-pass-wrap">
        <Lock className="cc-field__icon" size={16} aria-hidden="true" />
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          className={`cc-field__control cc-pass-control ${
            error ? 'cc-field__control--error' : ''
          }`.trim()}
          {...props}
        />
        <button
          type="button"
          className="cc-pass-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? (
        <span className="cc-field__error">{error}</span>
      ) : (
        helperText && <span className="cc-field__helper">{helperText}</span>
      )}
    </div>
  );
}
