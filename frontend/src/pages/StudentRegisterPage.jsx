import { useState } from 'react';
import {
  Building2,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  User,
  UserPlus,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, PasswordInput } from '../components';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{10,15}$/;

export function StudentRegisterPage() {
  const navigate = useNavigate();
  const { registerStudent } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    university: '',
    city: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!PHONE_REGEX.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10+ digit phone number.';
    }
    if (!form.university.trim()) {
      nextErrors.university = 'College or university name is required.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'Current city is required.';
    }
    if (!form.password) {
      nextErrors.password = 'Create a password.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.agreeTerms) {
      nextErrors.agreeTerms = 'Please accept the Terms & Privacy Policy.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await registerStudent({
        name: form.fullName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        university: form.university,
        college: form.university,
        city: form.city,
      });
      setSubmitted(true);
      navigate('/student-dashboard', { replace: true });
    } catch (error) {
      setSubmitError(
        error.message || 'Unable to create your account. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Student Registration"
      subtitle="Create your student profile to connect with verified local companions."
      highlightTitle="Never feel alone in a new city."
      highlightDesc="Tell us where you're studying and what support you need — from home-cooked meals to hospital accompaniment."
      highlights={[
        'Verified caretakers within 5 km of your campus or PG',
        'Optional parent dashboard for peace of mind',
        'Pause or switch companions anytime with zero lock-in',
      ]}
    >
      <div className="cc-field">
        <span className="cc-field__label">Registering as</span>
        <div className="auth-role-grid">
          <button
            type="button"
            className="auth-role-btn auth-role-btn--active"
            aria-pressed="true"
          >
            <span className="auth-role-btn__icon">
              <GraduationCap size={17} />
            </span>
            <span className="auth-role-btn__meta">
              <strong>Student</strong>
              <small>Selected role</small>
            </span>
          </button>

          <button
            type="button"
            className="auth-role-btn"
            onClick={() => navigate('/register/caretaker')}
          >
            <span className="auth-role-btn__icon">
              <HeartHandshake size={17} />
            </span>
            <span className="auth-role-btn__meta">
              <strong>Caretaker</strong>
              <small>Switch to Caretaker</small>
            </span>
          </button>
        </div>
      </div>

      {submitted && (
        <div className="auth-success-banner">
          Account created! Redirecting to your Student Dashboard...
        </div>
      )}
      {submitError && (
        <div className="auth-error-banner" role="alert">
          {submitError}
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Full Name"
          icon={User}
          placeholder="Arjun Mehra"
          value={form.fullName}
          error={errors.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
        />

        <div className="auth-row-2">
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="arjun@college.edu"
            value={form.email}
            error={errors.email}
            onChange={(e) => updateField('email', e.target.value)}
          />
          <Input
            label="Phone Number"
            type="tel"
            icon={Phone}
            placeholder="+91 98765 43210"
            value={form.phone}
            error={errors.phone}
            onChange={(e) => updateField('phone', e.target.value)}
          />
        </div>

        <div className="auth-row-2">
          <Input
            label="University / College"
            icon={Building2}
            placeholder="MIT Pune"
            value={form.university}
            error={errors.university}
            onChange={(e) => updateField('university', e.target.value)}
          />
          <Input
            label="Current City"
            icon={MapPin}
            placeholder="Pune, Maharashtra"
            value={form.city}
            error={errors.city}
            onChange={(e) => updateField('city', e.target.value)}
          />
        </div>

        <div className="auth-row-2">
          <PasswordInput
            label="Password"
            placeholder="Min. 8 characters"
            value={form.password}
            error={errors.password}
            onChange={(e) => updateField('password', e.target.value)}
          />
          <PasswordInput
            label="Confirm Password"
            placeholder="Re-enter password"
            value={form.confirmPassword}
            error={errors.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
          />
        </div>

        <div>
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={form.agreeTerms}
              onChange={(e) => updateField('agreeTerms', e.target.checked)}
            />
            <span>
              I agree to CareCircle's Terms of Service and Privacy Policy.
            </span>
          </label>
          {errors.agreeTerms && (
            <span className="cc-field__error">{errors.agreeTerms}</span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          icon={UserPlus}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating account...' : 'Create Student Account'}
        </Button>
      </form>

      <div className="auth-footer-links">
        <span>
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </span>
        <span>
          Looking to offer care services?{' '}
          <Link to="/register/caretaker" className="auth-link">
            Apply as a Caretaker
          </Link>
        </span>
      </div>
    </AuthLayout>
  );
}
