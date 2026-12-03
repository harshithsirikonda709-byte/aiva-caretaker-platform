import { useState } from 'react';
import {
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, PasswordInput } from '../components';
import { AuthLayout } from '../components/layout/AuthLayout';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{10,15}$/;

export function CaretakerRegisterPage() {
  const navigate = useNavigate();
  const { registerCaretaker } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    specialty: 'Home Meals & Emotional Support',
    experienceYears: '',
    bio: '',
    password: '',
    confirmPassword: '',
    consentVerification: false,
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
    if (!form.city.trim()) nextErrors.city = 'Service city is required.';
    if (!form.experienceYears.trim()) {
      nextErrors.experienceYears = 'Please enter years of experience.';
    }
    if (!form.bio.trim() || form.bio.trim().length < 20) {
      nextErrors.bio = 'Please write a short bio (at least 20 characters).';
    }
    if (!form.password) {
      nextErrors.password = 'Create a password.';
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.consentVerification) {
      nextErrors.consentVerification =
        'Background verification consent is required for all caretakers.';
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
      await registerCaretaker({
        name: form.fullName,
        email: form.email,
        password: form.password,
        phone: form.phone,
        city: form.city,
        headline: form.specialty,
        bio: form.bio,
        experienceYears: Number(form.experienceYears),
      });
      setSubmitted(true);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setSubmitError(
        error.message || 'Unable to submit your application. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Caretaker Registration"
      subtitle="Join CareCircle as a verified local companion and support students near you."
      highlightTitle="Turn warmth and care into meaningful impact."
      highlightDesc="Help students living away from home feel safe, nourished, and supported with flexible local schedules."
      highlights={[
        'Guaranteed monthly payouts & transparent student matching',
        'Multi-step ID & police clearance badge boosts trust',
        '24/7 CareCircle coordinator support whenever you need it',
      ]}
    >
      <div className="cc-field">
        <span className="cc-field__label">Registering as</span>
        <div className="auth-role-grid">
          <button
            type="button"
            className="auth-role-btn"
            onClick={() => navigate('/register/student')}
          >
            <span className="auth-role-btn__icon">
              <GraduationCap size={17} />
            </span>
            <span className="auth-role-btn__meta">
              <strong>Student</strong>
              <small>Switch to Student</small>
            </span>
          </button>

          <button
            type="button"
            className="auth-role-btn auth-role-btn--active"
            aria-pressed="true"
          >
            <span className="auth-role-btn__icon">
              <HeartHandshake size={17} />
            </span>
            <span className="auth-role-btn__meta">
              <strong>Caretaker</strong>
              <small>Selected role</small>
            </span>
          </button>
        </div>
      </div>

      {submitted && (
        <div className="auth-success-banner">
          Application submitted! Redirecting to CareCircle Caretaker Hub...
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
          placeholder="Sunita Sharma"
          value={form.fullName}
          error={errors.fullName}
          onChange={(e) => updateField('fullName', e.target.value)}
        />

        <div className="auth-row-2">
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="sunita.sharma@example.com"
            value={form.email}
            error={errors.email}
            onChange={(e) => updateField('email', e.target.value)}
          />
          <Input
            label="Phone Number"
            type="tel"
            icon={Phone}
            placeholder="+91 98230 11223"
            value={form.phone}
            error={errors.phone}
            onChange={(e) => updateField('phone', e.target.value)}
          />
        </div>

        <div className="auth-row-2">
          <Input
            label="City / Neighborhood"
            icon={MapPin}
            placeholder="Pune, Kothrud"
            value={form.city}
            error={errors.city}
            onChange={(e) => updateField('city', e.target.value)}
          />
          <Input
            label="Years of Experience"
            type="number"
            min="0"
            icon={Briefcase}
            placeholder="e.g. 5"
            value={form.experienceYears}
            error={errors.experienceYears}
            onChange={(e) => updateField('experienceYears', e.target.value)}
          />
        </div>

        <Input
          label="Primary Care Specialty"
          as="select"
          value={form.specialty}
          onChange={(e) => updateField('specialty', e.target.value)}
        >
          <option value="Home Meals & Emotional Support">
            Home Meals & Emotional Support
          </option>
          <option value="Medical Escort & Daily Check-ins">
            Medical Escort & Daily Check-ins
          </option>
          <option value="Errand Assistance & Mentorship">
            Errand Assistance & Mentorship
          </option>
          <option value="Full-Time Student Companion">
            Full-Time Student Companion
          </option>
        </Input>

        <Input
          label="Short Introduction"
          as="textarea"
          placeholder="Tell students and parents about your background, languages, and how you help..."
          value={form.bio}
          error={errors.bio}
          onChange={(e) => updateField('bio', e.target.value)}
        />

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
              checked={form.consentVerification}
              onChange={(e) =>
                updateField('consentVerification', e.target.checked)
              }
            />
            <span>
              I consent to CareCircle's government ID & background verification
              process.
            </span>
          </label>
          {errors.consentVerification && (
            <span className="cc-field__error">{errors.consentVerification}</span>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          icon={ShieldCheck}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting application...' : 'Submit Caretaker Application'}
        </Button>
      </form>

      <div className="auth-footer-links">
        <span>
          Already registered?{' '}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </span>
        <span>
          Are you a student looking for support?{' '}
          <Link to="/register/student" className="auth-link">
            Create Student Account
          </Link>
        </span>
      </div>
    </AuthLayout>
  );
}
