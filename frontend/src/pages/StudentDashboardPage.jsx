import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  GraduationCap,
  History,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState } from '../components';
import {
  formatBookingDate,
  getBookingStatusLabel,
  getBookingStatusVariant,
  getStudentBookings,
  updateBookingRequestStatus,
} from '../services/bookingService';
import { studentService } from '../services/studentService';
import { caretakerService } from '../services/caretakerService';
import './StudentDashboardPage.css';

export function StudentDashboardPage() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [recommendedCaretakers, setRecommendedCaretakers] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [recommendationError, setRecommendationError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isUpdatingBooking, setIsUpdatingBooking] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const loadStudentData = useCallback(async () => {
    try {
      const [dashboardResult, bookingsResult] = await Promise.all([
        studentService.getDashboard(),
        getStudentBookings({ page: 1, pageSize: 100 }),
      ]);
      setLoadError('');
      setRecommendationError('');
      setDashboard(dashboardResult);
      setBookings(bookingsResult.bookings);
      setRecommendationsLoading(true);
      caretakerService
        .search({
          location: dashboardResult.profile.city || undefined,
          page: 1,
          pageSize: 3,
          sort: 'recommended',
        })
        .then(({ caretakers }) => setRecommendedCaretakers(caretakers))
        .catch((error) =>
          setRecommendationError(
            error.message || 'Unable to load recommendations.',
          ),
        )
        .finally(() => setRecommendationsLoading(false));
    } catch (error) {
      setLoadError(error.message || 'Unable to load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudentData();
  }, [loadStudentData]);

  const profile = dashboard?.profile;
  const activeBookings = bookings.filter((booking) => booking.status === 'accepted');
  const pendingRequests = bookings.filter((booking) => booking.status === 'pending');
  const bookingHistory = bookings.filter((booking) =>
    ['completed', 'rejected', 'cancelled'].includes(booking.status),
  );
  const packageBookings = bookings;
  const profileTasks = [
    { id: 'pt-1', label: 'University / College Added', done: Boolean(profile?.university) },
    { id: 'pt-2', label: 'City Added', done: Boolean(profile?.city) },
    { id: 'pt-3', label: 'Emergency Contact Added', done: Boolean(profile?.emergencyContact) },
    { id: 'pt-4', label: 'Care Preferences Added', done: Boolean(profile?.preferences) },
  ];
  const completedCount = profileTasks.filter((task) => task.done).length;
  const completionPct = Math.round((completedCount / profileTasks.length) * 100);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3000);
  };

  const updateBookingStatus = async (id, status) => {
    setIsUpdatingBooking(true);
    setActionError('');
    try {
      const updatedBooking = await updateBookingRequestStatus(id, status);
      setBookings((current) =>
        current.map((booking) =>
          booking.id === id ? updatedBooking : booking,
        ),
      );
      showToast(`Booking ${status}.`);
    } catch (error) {
      setActionError(error.message || 'Unable to update this booking.');
    } finally {
      setIsUpdatingBooking(false);
    }
  };

  if (loading) {
    return <div className="page-section" role="status">Loading your dashboard...</div>;
  }
  if (loadError || !dashboard) {
    return (
      <div className="page-section">
        <p className="sd-booking-error" role="alert">
          {loadError || 'Your dashboard is unavailable.'}
        </p>
        <Button
          variant="primary"
          onClick={() => {
            setLoading(true);
            loadStudentData();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="page-section">
      {toastMessage && (
        <div className="sd-toast" role="status">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ─── Welcome Section ─── */}
      <section className="sd-welcome">
        <div className="sd-welcome__copy">
          <div className="sd-welcome__badges">
            <Badge variant="primary" dot>
              Student Account
            </Badge>
            <Badge variant="neutral">
              <GraduationCap size={12} aria-hidden="true" />{' '}
              {[profile.university, profile.city].filter(Boolean).join(' · ') ||
                profile.country ||
                'Complete your profile'}
            </Badge>
          </div>
          <h2 className="sd-welcome__title">Welcome back, {profile.name}</h2>
          <p className="sd-welcome__subtitle">
            {activeBookings.length > 0
              ? `You have ${activeBookings.length} active caretaker ${
                  activeBookings.length === 1 ? 'booking' : 'bookings'
                }.`
              : 'Explore verified caretakers and book a package that fits your needs.'}
          </p>
        </div>

        <div className="sd-welcome__stats">
          <div className="sd-mini-stat">
            <span>Active Bookings</span>
            <strong>{activeBookings.length}</strong>
          </div>
          <div className="sd-mini-stat">
            <span>Pending Requests</span>
            <strong>{pendingRequests.length}</strong>
          </div>
          <div className="sd-mini-stat">
            <span>Completed Visits</span>
            <strong>
              {bookings.filter((booking) => booking.status === 'completed').length}
            </strong>
          </div>
        </div>
      </section>

      {/* ─── Quick Actions ─── */}
      <section aria-label="Quick actions">
        <div className="sd-quick-actions">
          <button
            type="button"
            className="sd-quick-btn"
            onClick={() => navigate('/explore-caretakers')}
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--teal">
              <Search size={18} />
            </span>
            <span>Find a Caretaker</span>
          </button>

          <button
            type="button"
            className="sd-quick-btn"
            onClick={() => navigate('/explore-caretakers')}
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--amber">
              <CalendarCheck size={18} />
            </span>
            <span>Browse Packages</span>
          </button>

          <button
            type="button"
            className="sd-quick-btn"
            onClick={() => document.getElementById('booking-history')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--info">
              <History size={18} />
            </span>
            <span>Booking History</span>
          </button>

          <button
            type="button"
            className="sd-quick-btn"
            onClick={() => navigate('/explore-caretakers')}
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--danger">
              <MapPin size={18} />
            </span>
            <span>Find Nearby Care</span>
          </button>
        </div>
      </section>

      {/* ─── Profile Completion + Active Bookings ─── */}
      <div className="grid-asymmetric">
        <div className="stack-md">
          {/* Active Bookings */}
          <Card
            title="Active Bookings"
            subtitle="Your ongoing companion & care schedules"
            action={
              <Badge variant="success" dot>
                {activeBookings.length} Active
              </Badge>
            }
          >
            <div className="sd-booking-list">
              {activeBookings.map((booking) => (
                <div key={booking.id} className="sd-booking-row">
                  <Avatar name={booking.caretakerName} size="md" tone="teal" />
                  <div className="sd-booking-row__info">
                    <div className="sd-booking-row__top">
                      <strong>{booking.packageName}</strong>
                      <Badge variant={getBookingStatusVariant(booking.status)}>
                        {getBookingStatusLabel(booking.status)}
                      </Badge>
                    </div>
                    <p className="sd-booking-row__meta">
                      Caretaker: <strong>{booking.caretakerName}</strong>
                    </p>
                    <span className="sd-booking-row__next">
                      {formatBookingDate(booking.startDate)} –{' '}
                      {formatBookingDate(booking.endDate)}
                    </span>
                  </div>
                </div>
              ))}
              {activeBookings.length === 0 && (
                <EmptyState
                  icon={CalendarCheck}
                  title="No active bookings"
                  description="Accepted caretaker bookings will appear here."
                />
              )}
            </div>
          </Card>

          {/* Pending Requests */}
          <Card
            title="Pending Requests"
            subtitle="Requests awaiting caretaker confirmation"
            action={
              <Badge variant="warning">
                {pendingRequests.length} Pending
              </Badge>
            }
          >
            {pendingRequests.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No pending requests"
                description="Request a companion or medical escort from Recommended Caretakers below."
              />
            ) : (
              <div className="sd-booking-list">
                {pendingRequests.map((req) => (
                  <div key={req.id} className="sd-booking-row">
                    <Avatar name={req.caretakerName} size="md" tone="amber" />
                    <div className="sd-booking-row__info">
                      <div className="sd-booking-row__top">
                        <strong>{req.packageName}</strong>
                        <Badge variant="warning">
                          {getBookingStatusLabel(req.status)}
                        </Badge>
                      </div>
                      <p className="sd-booking-row__meta">
                        With <strong>{req.caretakerName}</strong> ·{' '}
                        {formatBookingDate(req.startDate)} – {formatBookingDate(req.endDate)}
                      </p>
                      <span className="sd-booking-row__note">
                        Estimated total: ₹{req.estimatedTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={X}
                      disabled={isUpdatingBooking}
                      onClick={() => updateBookingStatus(req.id, 'cancelled')}
                    >
                      Cancel
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="Package Booking Requests"
            subtitle="Track the status of your package bookings"
            action={
              <Badge variant="primary">{packageBookings.length} Requests</Badge>
            }
          >
            {actionError && (
              <p className="sd-booking-error" role="alert">
                {actionError}
              </p>
            )}
            {packageBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No package bookings yet"
                description="Choose a caretaker package to submit a booking request."
              />
            ) : (
              <div className="sd-booking-list">
                {packageBookings.map((booking) => (
                  <article className="sd-package-booking" key={booking.id}>
                    <div className="sd-booking-row__top">
                      <strong>{booking.caretakerName}</strong>
                      <Badge variant={getBookingStatusVariant(booking.status)} dot>
                        {getBookingStatusLabel(booking.status)}
                      </Badge>
                    </div>
                    <p className="sd-booking-row__meta">
                      {booking.packageName} · {booking.durationMonths}{' '}
                      {booking.durationMonths === 1 ? 'month' : 'months'}
                    </p>
                    <p className="sd-booking-row__meta">
                      {formatBookingDate(booking.startDate)} –{' '}
                      {formatBookingDate(booking.endDate)} · Estimated total:{' '}
                      <strong>
                        ₹{booking.estimatedTotal.toLocaleString('en-IN')}
                      </strong>
                    </p>
                    {['pending', 'accepted'].includes(booking.status) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isUpdatingBooking}
                        onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                      >
                        Cancel Booking
                      </Button>
                    )}
                    {booking.status === 'accepted' && (
                      <span className="sd-booking-row__note">
                        Your booking has been accepted by the caretaker.
                      </span>
                    )}
                    {booking.status === 'rejected' && (
                      <span className="sd-booking-row__note">
                        This request was declined by the caretaker.
                      </span>
                    )}
                  </article>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Profile Completion */}
        <Card
          title="Profile Completion"
          subtitle="Complete your profile for faster caretaker matching"
          action={<Badge variant="primary">{completionPct}%</Badge>}
        >
          <div className="sd-progress-wrap">
            <div
              className="sd-progress-bar"
              role="progressbar"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="sd-progress-bar__fill"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="sd-progress-hint">
              {completedCount} of {profileTasks.length} steps completed
            </p>
          </div>

          <ul className="sd-checklist">
            {profileTasks.map((task) => (
              <li key={task.id}>
                <div
                  className={`sd-check-item ${task.done ? 'sd-check-item--done' : ''}`}
                >
                  {task.done ? (
                    <CheckCircle2 size={18} className="sd-check-icon--done" />
                  ) : (
                    <Circle size={18} className="sd-check-icon--todo" />
                  )}
                  <span>{task.label}</span>
                  <small>{task.done ? 'Done' : 'Not added'}</small>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* ─── Recommended Caretakers ─── */}
      <Card
        title="Recommended Caretakers Near You"
        subtitle="Approved and active caretakers matched to your location"
        action={
          <Badge variant="primary">
            <Sparkles size={12} aria-hidden="true" /> Top Matches
          </Badge>
        }
      >
        {recommendationError && (
          <p className="sd-booking-error" role="alert">{recommendationError}</p>
        )}
        <div className="grid-3">
          {recommendedCaretakers.map((ct) => (
            <article key={ct.id} className="sd-ct-card">
              <div className="sd-ct-card__head">
                <Avatar name={ct.name} size="lg" tone="teal" />
                <div>
                  <div className="sd-ct-card__name-row">
                    <h3>{ct.name}</h3>
                    <ShieldCheck
                      size={15}
                      className="sd-verified-icon"
                      aria-label="Verified"
                    />
                  </div>
                  <p className="sd-ct-card__loc">
                    <MapPin size={12} aria-hidden="true" /> {ct.location}
                  </p>
                </div>
              </div>

              <p className="sd-ct-card__spec">{ct.headline}</p>

              <div className="sd-ct-card__meta">
                <span className="sd-ct-card__rating">
                  <Star size={14} className="sd-star" />
                  <strong>{ct.rating}</strong> ({ct.reviewCount})
                </span>
                <strong className="sd-ct-card__rate">
                  From ₹{Number(ct.startingPrice).toLocaleString('en-IN')}/mo
                </strong>
              </div>

              <div className="sd-ct-card__tags">
                {[...(ct.languages || []), ct.availability, 'Verified']
                  .filter(Boolean)
                  .map((tag, index) => (
                    <Badge key={`${tag}-${index}`} variant="neutral">
                      {tag}
                    </Badge>
                  ))}
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                icon={Plus}
                onClick={() => navigate(`/explore-caretakers/${ct.id}`)}
              >
                View Packages
              </Button>
            </article>
          ))}
          {recommendationsLoading && (
            <p role="status">Loading caretaker recommendations...</p>
          )}
          {recommendedCaretakers.length === 0 &&
            !recommendationError &&
            !recommendationsLoading && (
            <EmptyState
              icon={Search}
              title="No recommendations yet"
              description="Try exploring the caretaker directory to find an available match."
            />
          )}
        </div>
      </Card>

      {/* ─── Booking History ─── */}
      <div id="booking-history">
        <Card
          title="Booking History"
          subtitle="Completed, declined, and cancelled bookings"
          action={
            <Badge variant="neutral">
              <History size={12} aria-hidden="true" /> {bookingHistory.length} Past
            </Badge>
          }
        >
          <div className="sd-table-wrap">
          <table className="sd-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Service</th>
                <th>Caretaker</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {bookingHistory.map((item) => (
                <tr key={item.id}>
                  <td>{formatBookingDate(item.startDate)}</td>
                  <td>
                    <strong>{item.packageName}</strong>
                  </td>
                  <td>{item.caretakerName}</td>
                  <td>₹{item.estimatedTotal.toLocaleString('en-IN')}</td>
                  <td>
                    <Badge variant={getBookingStatusVariant(item.status)}>
                      {getBookingStatusLabel(item.status)}
                    </Badge>
                  </td>
                  <td>
                    <span className="sd-table-rating">—</span>
                  </td>
                </tr>
              ))}
              {bookingHistory.length === 0 && (
                <tr>
                  <td colSpan="6">Your completed booking history will appear here.</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
