import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  IndianRupee,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Badge, Button, Card, EmptyState } from '../components';
import {
  formatBookingDate,
  getCaretakerBookings,
  getBookingStatusLabel,
  getBookingStatusVariant,
  updateBookingRequestStatus,
} from '../services/bookingService';
import { caretakerService } from '../services/caretakerService';
import './DashboardPage.css';

const WEEKDAYS = [
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
];
const AVAILABILITY_OPTIONS = [
  { label: 'Morning', startTime: '08:00', endTime: '12:00' },
  { label: 'Afternoon', startTime: '12:00', endTime: '16:00' },
  { label: 'Evening', startTime: '16:00', endTime: '20:00' },
];

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function formatWeekday(weekday) {
  return weekday.charAt(0) + weekday.slice(1).toLowerCase();
}

function getLastSixMonths(bookings) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const amount = bookings
      .filter((booking) => booking.createdAt?.startsWith(key))
      .reduce((total, booking) => total + booking.monthlyPrice, 0);
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      amount,
    };
  });
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [publicProfile, setPublicProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reviewsError, setReviewsError] = useState('');
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [profileResult, bookingResult, availabilityResult] =
        await Promise.all([
          caretakerService.getProfile(),
          getCaretakerBookings({ page: 1, pageSize: 100 }),
          caretakerService.getAvailability(),
        ]);
      setLoadError('');
      setProfile(profileResult.profile);
      setBookings(bookingResult.bookings);
      setAvailability(availabilityResult.availability || availabilityResult);
      if (profileResult.profile.verificationStatus === 'VERIFIED') {
        setReviewsLoading(true);
        setReviewsError('');
        caretakerService
          .getById(profileResult.profile.id)
          .then(({ caretaker }) => setPublicProfile(caretaker))
          .catch((error) => {
            setReviewsError(error.message || 'Unable to load reviews.');
          })
          .finally(() => setReviewsLoading(false));
      } else {
        setPublicProfile(null);
        setReviewsLoading(false);
      }
    } catch (error) {
      setLoadError(error.message || 'Unable to load your caretaker dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pendingBookings = bookings.filter(
    (booking) => booking.status === 'pending',
  );
  const acceptedBookings = bookings.filter(
    (booking) => booking.status === 'accepted',
  );
  const activeStudents = useMemo(() => {
    const uniqueStudents = new Map();
    acceptedBookings.forEach((booking) => {
      const key = booking.student?.profileId || booking.studentName;
      if (key && !uniqueStudents.has(key)) {
        uniqueStudents.set(key, {
          name: booking.studentName || 'Student',
          plan: booking.packageName,
        });
      }
    });
    return [...uniqueStudents.values()];
  }, [acceptedBookings]);
  const bookingHistory = bookings
    .filter((booking) => booking.status !== 'pending')
    .slice(0, 5);
  const monthlyEstimate = acceptedBookings.reduce(
    (total, booking) => total + booking.monthlyPrice,
    0,
  );
  const monthlyEarnings = getLastSixMonths(acceptedBookings);
  const monthlyPeak = Math.max(...monthlyEarnings.map(({ amount }) => amount), 1);
  const weeklyAvailability = WEEKDAYS.map((day) => ({
    day,
    slots: availability.filter((item) => item.weekday === day),
  }));
  const isAvailable = availability.some((item) => item.isActive);

  const updateBooking = async (id, status) => {
    setIsUpdating(true);
    setActionError('');
    try {
      const updatedBooking = await updateBookingRequestStatus(id, status);
      setBookings((current) =>
        current.map((booking) =>
          booking.id === id ? updatedBooking : booking,
        ),
      );
    } catch (error) {
      setActionError(error.message || 'Unable to update the booking status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleAvailability = async () => {
    setActionError('');
    try {
      const nextState = !isAvailable;
      const updated = await Promise.all(
        availability.map((item) =>
          caretakerService.updateAvailability(item.id, { isActive: nextState }),
        ),
      );
      setAvailability(updated.map((result) => result.availability || result));
    } catch (error) {
      setActionError(error.message || 'Unable to update availability.');
      await loadDashboard();
    }
  };

  const addAvailabilitySlot = async (weekday, slot) => {
    try {
      const result = await caretakerService.createAvailability({
        weekday,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
      setAvailability((current) => [...current, result.availability || result]);
      setActionError('');
    } catch (error) {
      setActionError(error.message || 'Unable to add this availability.');
    }
  };

  const removeAvailabilitySlot = async (id) => {
    try {
      await caretakerService.deleteAvailability(id);
      setAvailability((current) => current.filter((item) => item.id !== id));
      setActionError('');
    } catch (error) {
      setActionError(error.message || 'Unable to remove this availability.');
    }
  };

  if (loading) {
    return <div className="page-section" role="status">Loading your dashboard...</div>;
  }
  if (loadError || !profile) {
    return (
      <div className="page-section">
        <p className="ctd-error" role="alert">
          {loadError || 'Your caretaker profile is unavailable.'}
        </p>
        <Button
          variant="primary"
          onClick={() => {
            setLoading(true);
            loadDashboard();
          }}
        >
          Retry
        </Button>
      </div>
    );
  };

  return (
    <div className="page-section ctd-page">
      {actionError && <p className="ctd-error" role="alert">{actionError}</p>}
      <header className="ctd-page-header">
        <div>
          <p className="ctd-eyebrow">CARETAKER WORKSPACE</p>
          <h1 className="page-header__title">
            Good morning, {profile.name.split(' ')[0]}
          </h1>
          <p className="page-header__subtitle">
            Your care work, student connections, and schedule at a glance.
          </p>
        </div>
        <Badge
          variant={
            profile.verificationStatus === 'VERIFIED' ? 'success' : 'warning'
          }
          dot
        >
          {profile.verificationStatus.replaceAll('_', ' ')}
        </Badge>
      </header>

      <section className="ctd-profile">
        <Avatar name={profile.name} size="lg" tone="teal" />
        <div className="ctd-profile__main">
          <div className="ctd-profile__name-row">
            <h2>{profile.name}</h2>
            <Badge variant={profile.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}>
              <ShieldCheck size={13} aria-hidden="true" />{' '}
              {profile.verificationStatus.replaceAll('_', ' ')}
            </Badge>
          </div>
          <p>{profile.headline || 'Add a headline to complete your profile.'}</p>
          <div className="ctd-profile__meta">
            <span>
              <MapPin size={14} aria-hidden="true" />{' '}
              {[profile.neighborhood, profile.city, profile.country]
                .filter(Boolean)
                .join(', ') || 'Location not set'}
            </span>
            <span>
              <Star size={14} aria-hidden="true" />{' '}
              {(publicProfile?.rating || 0).toFixed(1)} (
              {publicProfile?.reviewCount || 0} reviews)
            </span>
            <span>
              <CheckCircle2 size={14} aria-hidden="true" /> Profile completeness{' '}
              {Math.round(
                ([profile.headline, profile.introduction, profile.city, profile.languages?.length]
                  .filter(Boolean).length / 4) * 100,
              )}%
            </span>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/explore-caretakers/${profile.id}`)}
        >
          View public profile <ArrowRight size={14} />
        </Button>
      </section>

      <div className="ctd-stats">
        <article className="ctd-stat">
          <span className="ctd-stat__icon ctd-stat__icon--amber"><Clock3 size={18} /></span>
          <div><span>Booking requests</span><strong>{pendingBookings.length}</strong><small>Waiting for your response</small></div>
        </article>
        <article className="ctd-stat">
          <span className="ctd-stat__icon ctd-stat__icon--teal"><Users size={18} /></span>
          <div><span>Active students</span><strong>{activeStudents.length}</strong><small>Currently in your care</small></div>
        </article>
        <article className="ctd-stat">
          <span className="ctd-stat__icon ctd-stat__icon--blue"><Star size={18} /></span>
          <div><span>Average rating</span><strong>{(publicProfile?.rating || 0).toFixed(1)}<small className="ctd-stat__suffix"> / 5</small></strong><small>From {publicProfile?.reviewCount || 0} reviews</small></div>
        </article>
        <article className="ctd-stat">
          <span className="ctd-stat__icon ctd-stat__icon--green"><IndianRupee size={18} /></span>
          <div><span>Monthly estimate</span><strong>{formatCurrency(monthlyEstimate)}</strong><small>Informational only · no payments</small></div>
        </article>
      </div>

      <div className="ctd-columns">
        <div className="ctd-main-column">
          <Card
            title="Booking requests"
            subtitle="Review new requests and respond to students."
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard/booking-requests')}
              >
                View all <ArrowRight size={14} />
              </Button>
            }
          >
            {pendingBookings.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="You're all caught up"
                description="New package requests for your profile will appear here."
              />
            ) : (
              <div className="ctd-request-list">
                {pendingBookings.slice(0, 3).map((booking) => (
                  <article className="ctd-request" key={booking.id}>
                    <div className="ctd-request__top">
                      <Avatar name={booking.studentName || 'Student'} size="md" tone="amber" />
                      <div className="ctd-request__details">
                        <strong>{booking.studentName || 'New student request'}</strong>
                        <span>{booking.packageName} · {booking.durationMonths} {booking.durationMonths === 1 ? 'month' : 'months'}</span>
                      </div>
                      <Badge variant="warning" dot>New</Badge>
                    </div>
                    <div className="ctd-request__meta">
                      <span>Starts {formatBookingDate(booking.startDate)}</span>
                      <strong>{formatCurrency(booking.estimatedTotal)} estimated</strong>
                    </div>
                    <div className="ctd-request__actions">
                      <Button
                        variant="primary"
                        size="sm"
                        icon={Check}
                        disabled={isUpdating}
                        onClick={() => updateBooking(booking.id, 'accepted')}
                      >
                        Accept
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={X}
                        disabled={isUpdating}
                        onClick={() => updateBooking(booking.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="Active students"
            subtitle="Students currently connected to your care plans."
            action={<Badge variant="primary">{activeStudents.length} active</Badge>}
          >
            <div className="ctd-student-list">
              {activeStudents.map((student) => (
                <div className="ctd-student" key={student.name}>
                  <Avatar name={student.name} size="md" tone="teal" />
                  <div className="ctd-student__info">
                    <strong>{student.name}</strong>
                    <span>{student.plan}</span>
                  </div>
                  <span className="ctd-student__plan">{student.plan}</span>
                  <Badge variant="success" dot>Active</Badge>
                </div>
              ))}
              {activeStudents.length === 0 && (
                <EmptyState
                  icon={Users}
                  title="No active students"
                  description="Students with accepted bookings will appear here."
                />
              )}
            </div>
          </Card>

          <Card title="Booking history" subtitle="Recent student booking activity.">
            <div className="ctd-history-list">
              {bookingHistory.map((booking) => (
                <div className="ctd-history-row" key={booking.id}>
                  <div>
                    <strong>{booking.studentName || 'Student'}</strong>
                    <span>{booking.packageName} · {formatBookingDate(booking.startDate)}</span>
                  </div>
                  <span className="ctd-history-row__amount">{formatCurrency(booking.estimatedTotal)}</span>
                  <Badge variant={getBookingStatusVariant(booking.status)} dot>
                    {getBookingStatusLabel(booking.status)}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="ctd-side-column">
          <Card
            title="Availability"
            subtitle="Choose when students can request your care."
            action={
              <button
                type="button"
                className={`ctd-switch ${isAvailable ? 'ctd-switch--on' : ''}`}
                role="switch"
                aria-checked={isAvailable}
                aria-label="Accept new booking requests"
                disabled={!availability.length}
                onClick={toggleAvailability}
              >
                <span />
              </button>
            }
          >
            <div className="ctd-availability">
              <p className="ctd-availability__state">
                {availability.length === 0
                  ? 'Add an availability window to start accepting requests'
                  : isAvailable
                    ? 'Accepting new requests'
                    : 'Paused for new requests'}
              </p>
              {weeklyAvailability.map(({ day, slots }) => (
                <div className="ctd-day" key={day}>
                  <span className={`ctd-day__toggle ${slots.length ? 'ctd-day__toggle--active' : ''}`}>
                    {formatWeekday(day)}
                  </span>
                  <div className="ctd-day__slots">
                    {slots.length ? (
                      slots.map((slot) => (
                        <button
                          type="button"
                          className="ctd-slot"
                          key={slot.id}
                          onClick={() => removeAvailabilitySlot(slot.id)}
                          aria-label={`Remove ${slot.startTime} to ${slot.endTime} on ${day}`}
                        >
                          {slot.startTime}–{slot.endTime}
                          <X size={11} aria-hidden="true" />
                        </button>
                      ))
                    ) : null}
                    {AVAILABILITY_OPTIONS.filter(
                      (option) => !slots.some(
                        (slot) => slot.startTime === option.startTime,
                      ),
                    ).map((slot) => (
                      <button
                        type="button"
                        className="ctd-slot ctd-slot--add"
                        key={slot.startTime}
                        onClick={() => addAvailabilitySlot(day, slot)}
                        aria-label={`Add ${slot.label} availability on ${day}`}
                      >
                        + {slot.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Monthly earnings overview"
            subtitle="A snapshot of estimated activity."
          >
            <div className="ctd-earnings-total">
              <div>
                <span>Estimated this month</span>
                <strong>{formatCurrency(monthlyEstimate)}</strong>
              </div>
            </div>
            <div className="ctd-chart" aria-label="Estimated earnings over the last six months">
              {monthlyEarnings.map(({ month, amount }) => (
                <div className="ctd-chart__item" key={month}>
                  <span className="ctd-chart__amount">{formatCurrency(amount)}</span>
                  <div className="ctd-chart__track">
                    <span style={{ height: `${(amount / monthlyPeak) * 100}%` }} />
                  </div>
                  <span className="ctd-chart__month">{month}</span>
                </div>
              ))}
            </div>
            <p className="ctd-earnings-note">
              <IndianRupee size={13} aria-hidden="true" />
              Estimate for reference only. Payments are not processed in this dashboard.
            </p>
          </Card>

          <Card
            title="Recent reviews"
            subtitle={`${publicProfile?.reviewCount || 0} reviews from students`}
          >
            {reviewsError && <p className="ctd-error" role="alert">{reviewsError}</p>}
            {reviewsLoading && <p role="status">Loading reviews...</p>}
            <div className="ctd-reviews">
              {(publicProfile?.reviews || []).slice(0, 2).map((review) => (
                <article className="ctd-review" key={review.id}>
                  <div className="ctd-review__header">
                    <Avatar name={review.author} size="sm" tone="blue" />
                    <div>
                      <strong>{review.author}</strong>
                      <span>{review.role} · {review.date}</span>
                    </div>
                    <span className="ctd-review__rating"><Star size={13} /> {review.rating}</span>
                  </div>
                  <p>{review.comment}</p>
                </article>
              ))}
              {!reviewsError &&
                !reviewsLoading &&
                (publicProfile?.reviews || []).length === 0 && (
                <EmptyState
                  icon={Star}
                  title="No reviews yet"
                  description="Student reviews will appear here after completed bookings."
                />
              )}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
