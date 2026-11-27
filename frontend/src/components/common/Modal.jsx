import { useEffect } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

export function Modal({ isOpen, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="cc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cc-modal-title"
      onClick={onClose}
    >
      <div className="cc-modal" onClick={(event) => event.stopPropagation()}>
        <header className="cc-modal__header">
          <div>
            <h2 id="cc-modal-title" className="cc-modal__title">
              {title}
            </h2>
            {subtitle && <p className="cc-modal__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="cc-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </header>
        <div className="cc-modal__body">{children}</div>
      </div>
    </div>
  );
}
