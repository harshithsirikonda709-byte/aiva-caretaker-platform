import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  HeartHandshake,
  History,
  MapPin,
  MessageCircle,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Utensils,
  X,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState, Modal, Input } from '../components';
import {
  formatBookingDate,
  getBookingStatusLabel,
  getBookingStatusVariant,
  readBookingRequests,
  updateBookingRequestStatus,
} from '../services/bookingService';
import './StudentDashboardPage.css';

const INITIAL_PROFILE_TASKS = [
  { id: 'pt-1', label: 'University ID Verified', done: true },
  { id: 'pt-2', label: 'Emergency Contact Added', done: true },
  { id: 'pt-3', label: 'Dietary & Allergy Notes', done: true },
  { id: 'pt-4', label: 'Link Parent Dashboard', done: false },
];

const RECOMMENDED_CARETAKERS = [
  {
    id: 'rc-1',
    name: 'Sunita Sharma',
    location: 'Kothrud · 1.2 km away',
    specialty: 'Home-Cooked Meals & Daily Check-ins',
    rating: 4.9,
    reviews: 142,
    rate: '₹3,499/mo',
    tags: ['Vegetarian Meals', 'Hindi & Marathi', 'Verified'],
  },
  {
    id: 'rc-2',
    name: 'Dr. Ramesh Kulkarni',
    location: 'Karve Nagar · 2.1 km away',
    specialty: 'Medical Escort & Wellness Visits',
    rating: 4.8,
    reviews: 89,
    rate: '₹499/visit',
    tags: ['First-Aid Certified', 'Hospital Escort', 'Verified'],
  },
  {
    id: 'rc-3',
    name: 'Meera Joshi',
    location: 'Deccan · 2.8 km away',
    specialty: 'Errands, Laundry & Emotional Support',
    rating: 4.9,
    reviews: 114,
    rate: '₹2,999/mo',
    tags: ['Evening Support', 'English & Hindi', 'Verified'],
  },
];

const INITIAL_ACTIVE_BOOKINGS = [
  {
    id: 'ab-1',
    service: 'Companion Plan · Home Meals & Check-in',
    caretaker: 'Sunita Sharma',
    schedule: 'Mon, Wed, Fri · 7:30 PM',
    nextSession: 'Today, 7:30 PM',
    status: 'Active',
  },
  {
    id: 'ab-2',
    service: 'Weekly Grocery & Pharmacy Run',
    caretaker: 'Meera Joshi',
    schedule: 'Every Saturday · 11:00 AM',
    nextSession: 'Sat, 11:00 AM',
    status: 'Confirmed',
  },
];

const INITIAL_PENDING_REQUESTS = [
  {
    id: 'pr-1',
    service: 'Dental Clinic Escort',
    caretaker: 'Dr. Ramesh Kulkarni',
    requestedDate: 'Tomorrow · 10:00 AM',
    notes: 'Routine checkup at Sahyadri Clinic',
    status: 'Awaiting Confirmation',
  },
];

const BOOKING_HISTORY = [
  {
    id: 'bh-1',
    date: 'Nov 22, 2026',
    service: 'Home-Cooked Tiffin Delivery (4 meals)',
    caretaker: 'Sunita Sharma',
    amount: '₹850',
    status: 'Completed',
    rating: 5,
  },
  {
    id: 'bh-2',
    date: 'Nov 15, 2026',
    service: 'Clinic Visit & Prescription Pickup',
    caretaker: 'Dr. Ramesh Kulkarni',
    amount: '₹499',
    status: 'Completed',
    rating: 5,
  },
  {
    id: 'bh-3',
    date: 'Nov 08, 2026',
    service: 'PG Settling-in & Local Errands',
    caretaker: 'Meera Joshi',
    amount: '₹600',
    status: 'Completed',
    rating: 4.8,
  },
];

function getInitialPackageBookingState() {
  try {
    return { bookings: readBookingRequests(), error: '' };
  } catch (error) {
    return {
      bookings: [],
      error:
        error instanceof Error
          ? error.message
          : 'Unable to load package booking requests.',
    };
  }
}

export function StudentDashboardPage() {
  const navigate = useNavigate();
  const [profileTasks, setProfileTasks] = useState(INITIAL_PROFILE_TASKS);
  const [activeBookings] = useState(INITIAL_ACTIVE_BOOKINGS);
  const [pendingRequests, setPendingRequests] = useState(INITIAL_PENDING_REQUESTS);
  const [bookingModal, setBookingModal] = useState(null);
  const [bookingNote, setBookingNote] = useState('');
  const [bookingDate, setBookingDate] = useState('Tomorrow · 5:00 PM');
  const [toastMessage, setToastMessage] = useState('');
  const [initialPackageBookingState] = useState(getInitialPackageBookingState);
  const [packageBookings, setPackageBookings] = useState(
    initialPackageBookingState.bookings,
  );
  const [packageBookingError, setPackageBookingError] = useState(
    initialPackageBookingState.error,
  );

  const completedCount = profileTasks.filter((t) => t.done).length;
  const completionPct = Math.round((completedCount / profileTasks.length) * 100);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3000);
  };

  const toggleProfileTask = (id) => {
    setProfileTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    );
  };

  const handleRequestSubmit = (event) => {
    event.preventDefault();
    if (!bookingModal) return;

    const newRequest = {
      id: `pr-${Date.now()}`,
      service: bookingModal.specialty,
      caretaker: bookingModal.name,
      requestedDate: bookingDate,
      notes: bookingNote || 'Standard companion visit',
      status: 'Awaiting Confirmation',
    };

    setPendingRequests((prev) => [newRequest, ...prev]);
    setBookingModal(null);
    setBookingNote('');
    showToast(`Booking request sent to ${bookingModal.name}`);
  };

  const cancelPendingRequest = (id) => {
    setPendingRequests((prev) => prev.filter((item) => item.id !== id));
    showToast('Pending request cancelled.');
  };

  const confirmPackageBooking = (id) => {
    try {
      setPackageBookings(updateBookingRequestStatus(id, 'confirmed'));
      setPackageBookingError('');
      showToast('Booking confirmed. No payment has been taken.');
    } catch (error) {
      setPackageBookingError(
        error instanceof Error
          ? error.message
          : 'Unable to confirm this booking.',
      );
    }
  };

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
              Companion Plan Active
            </Badge>
            <Badge variant="neutral">
              <GraduationCap size={12} aria-hidden="true" /> MIT Pune · Kothrud
            </Badge>
          </div>
          <h2 className="sd-welcome__title">Welcome back, Arjun Mehra</h2>
          <p className="sd-welcome__subtitle">
            Your next home-cooked meal & wellness check-in with{' '}
            <strong>Sunita Sharma</strong> is scheduled for{' '}
            <strong>Today at 7:30 PM</strong>.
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
            <strong>{BOOKING_HISTORY.length}</strong>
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
            onClick={() =>
              setBookingModal({
                ...RECOMMENDED_CARETAKERS[0],
                specialty: 'Home-Cooked Meal Delivery',
              })
            }
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--amber">
              <Utensils size={18} />
            </span>
            <span>Book Home Meal</span>
          </button>

          <button
            type="button"
            className="sd-quick-btn"
            onClick={() =>
              setBookingModal({
                ...RECOMMENDED_CARETAKERS[1],
                specialty: 'Medical & Clinic Escort',
              })
            }
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--info">
              <Stethoscope size={18} />
            </span>
            <span>Medical Escort</span>
          </button>

          <button
            type="button"
            className="sd-quick-btn"
            onClick={() =>
              showToast('24/7 Emergency Helpline: +91 1800-CARE-NOW (Connected)')
            }
          >
            <span className="sd-quick-btn__icon sd-quick-btn__icon--danger">
              <PhoneCall size={18} />
            </span>
            <span>24/7 Emergency Line</span>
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
                  <Avatar name={booking.caretaker} size="md" tone="teal" />
                  <div className="sd-booking-row__info">
                    <div className="sd-booking-row__top">
                      <strong>{booking.service}</strong>
                      <Badge variant="success">{booking.status}</Badge>
                    </div>
                    <p className="sd-booking-row__meta">
                      Caretaker: <strong>{booking.caretaker}</strong> ·{' '}
                      {booking.schedule}
                    </p>
                    <span className="sd-booking-row__next">
                      <Clock size={13} aria-hidden="true" /> Next:{' '}
                      {booking.nextSession}
                    </span>
                  </div>
                  <Button
                    variant="soft"
                    size="sm"
                    icon={MessageCircle}
                    onClick={() =>
                      showToast(`Opened chat with ${booking.caretaker}`)
                    }
                  >
                    Message
                  </Button>
                </div>
              ))}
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
                    <Avatar name={req.caretaker} size="md" tone="amber" />
                    <div className="sd-booking-row__info">
                      <div className="sd-booking-row__top">
                        <strong>{req.service}</strong>
                        <Badge variant="warning">{req.status}</Badge>
                      </div>
                      <p className="sd-booking-row__meta">
                        With <strong>{req.caretaker}</strong> ·{' '}
                        {req.requestedDate}
                      </p>
                      <span className="sd-booking-row__note">{req.notes}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={X}
                      onClick={() => cancelPendingRequest(req.id)}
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
            subtitle="Track package requests and confirm accepted bookings"
            action={
              <Badge variant="primary">{packageBookings.length} Requests</Badge>
            }
          >
            {packageBookingError && (
              <p className="sd-booking-error" role="alert">
                {packageBookingError}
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
                    {booking.status === 'accepted' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => confirmPackageBooking(booking.id)}
                      >
                        Confirm Booking
                      </Button>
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
                <button
                  type="button"
                  className={`sd-check-item ${task.done ? 'sd-check-item--done' : ''}`}
                  onClick={() => toggleProfileTask(task.id)}
                >
                  {task.done ? (
                    <CheckCircle2 size={18} className="sd-check-icon--done" />
                  ) : (
                    <Circle size={18} className="sd-check-icon--todo" />
                  )}
                  <span>{task.label}</span>
                  <small>{task.done ? 'Done' : 'Complete'}</small>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* ─── Recommended Caretakers ─── */}
      <Card
        title="Recommended Caretakers Near You"
        subtitle="Verified companions matched to MIT Pune & Kothrud"
        action={
          <Badge variant="primary">
            <Sparkles size={12} aria-hidden="true" /> Top Matches
          </Badge>
        }
      >
        <div className="grid-3">
          {RECOMMENDED_CARETAKERS.map((ct) => (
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

              <p className="sd-ct-card__spec">{ct.specialty}</p>

              <div className="sd-ct-card__meta">
                <span className="sd-ct-card__rating">
                  <Star size={14} className="sd-star" />
                  <strong>{ct.rating}</strong> ({ct.reviews})
                </span>
                <strong className="sd-ct-card__rate">{ct.rate}</strong>
              </div>

              <div className="sd-ct-card__tags">
                {ct.tags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>

              <Button
                variant="primary"
                size="sm"
                fullWidth
                icon={Plus}
                onClick={() => setBookingModal(ct)}
              >
                Request Booking
              </Button>
            </article>
          ))}
        </div>
      </Card>

      {/* ─── Booking History ─── */}
      <Card
        title="Booking History"
        subtitle="Your past completed sessions and meal deliveries"
        action={
          <Badge variant="neutral">
            <History size={12} aria-hidden="true" /> {BOOKING_HISTORY.length} Past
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
              {BOOKING_HISTORY.map((item) => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>
                    <strong>{item.service}</strong>
                  </td>
                  <td>{item.caretaker}</td>
                  <td>{item.amount}</td>
                  <td>
                    <Badge variant="success">{item.status}</Badge>
                  </td>
                  <td>
                    <span className="sd-table-rating">
                      <Star size={13} className="sd-star" /> {item.rating}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ─── Request Booking Modal ─── */}
      <Modal
        isOpen={Boolean(bookingModal)}
        onClose={() => setBookingModal(null)}
        title={`Request Booking · ${bookingModal?.name || ''}`}
        subtitle={bookingModal?.specialty}
      >
        <form className="stack-md" onSubmit={handleRequestSubmit}>
          <Input
            label="Preferred Date & Time"
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            required
          />
          <Input
            label="Notes for Caretaker"
            as="textarea"
            placeholder="Share dietary preferences, clinic location, or special instructions..."
            value={bookingNote}
            onChange={(e) => setBookingNote(e.target.value)}
          />
          <div className="sd-modal-actions">
            <Button variant="secondary" onClick={() => setBookingModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon={HeartHandshake}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
