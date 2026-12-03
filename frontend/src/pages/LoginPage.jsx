import { useState } from 'react';
import {
  GraduationCap,
  HeartHandshake,
  LogIn,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, PasswordInput } from '../components';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: true,
  });
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormMessage('');

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      const destinations = {
        STUDENT: '/student-dashboard',
        CARETAKER: '/dashboard',
        ADMIN: '/admin',
      };
      navigate(destinations[user.role] || '/', { replace: true });
    } catch (error) {
      setFormMessage(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title={`${roleLabel} Login`}
      subtitle="Sign in to manage your CareCircle bookings, check-ins, and messages."
      highlightTitle="Welcome back to your trusted circle."
      highlightDesc="Whether you are studying away from home or supporting students in your neighborhood, everything you need is one sign-in away."
      highlights={[
        'Instant access to active companion bookings & check-ins',
        '24/7 emergency support line & parent wellness summaries',
        'Verified local companions across 50+ university cities',
      ]}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="cc-field">
          <span className="cc-field__label">Select your role</span>
          <div className="auth-role-grid" role="radiogroup" aria-label="Account role">
            <button
              type="button"
              role="radio"
              aria-checked={role === 'student'}
              className={`auth-role-btn ${role === 'student' ? 'auth-role-btn--active' : ''}`}
              onClick={() => setRole('student')}
            >
              <span className="auth-role-btn__icon">
                <GraduationCap size={17} />
              </span>
              <span className="auth-role-btn__meta">
                <strong>Student</strong>
                <small>Find & book care</small>
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={role === 'admin'}
              className={`auth-role-btn ${role === 'admin' ? 'auth-role-btn--active' : ''}`}
              onClick={() => setRole('admin')}
            >
              <span className="auth-role-btn__icon">
                <ShieldCheck size={17} />
              </span>
              <span className="auth-role-btn__meta">
                <strong>Admin</strong>
                <small>Manage CareCircle</small>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={role === 'caretaker'}
              className={`auth-role-btn ${role === 'caretaker' ? 'auth-role-btn--active' : ''}`}
              onClick={() => setRole('caretaker')}
            >
              <span className="auth-role-btn__icon">
                <HeartHandshake size={17} />
              </span>
              <span className="auth-role-btn__meta">
                <strong>Caretaker</strong>
                <small>Support students</small>
              </span>
            </button>
          </div>
        </div>

        {formMessage && <div className="auth-error-banner">{formMessage}</div>}

        <Input
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="arjun.mehra@university.edu"
          value={form.email}
          error={errors.email}
          onChange={(e) => {
            setForm({ ...form, email: e.target.value });
            if (errors.email) setErrors({ ...errors, email: '' });
          }}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          value={form.password}
          error={errors.password}
          onChange={(e) => {
            setForm({ ...form, password: e.target.value });
            if (errors.password) setErrors({ ...errors, password: '' });
          }}
        />

        <div className="auth-meta-row">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => setForm({ ...form, remember: e.target.checked })}
            />
            <span>Keep me signed in</span>
          </label>

          <Link to="/register/student" className="auth-link">
            Need an account?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          icon={LogIn}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Signing in…'
            : `Sign In as ${roleLabel}`}
        </Button>
      </form>

      <div className="auth-footer-links">
        <span>
          New student away from home?{' '}
          <Link to="/register/student" className="auth-link">
            Create Student Account
          </Link>
        </span>
        <span>
          Want to join as a local companion?{' '}
          <Link to="/register/caretaker" className="auth-link">
            Register as a Caretaker
          </Link>
        </span>
      </div>
    </AuthLayout>
  );
}
