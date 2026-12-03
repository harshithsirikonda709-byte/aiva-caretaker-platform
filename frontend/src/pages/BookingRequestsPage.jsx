import { useEffect, useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '../components';
import {
  BOOKING_STATUSES,
  formatBookingDate,
  getCaretakerBookings,
  getBookingStatusLabel,
  getBookingStatusVariant,
  updateBookingRequestStatus,
} from '../services/bookingService';
import './BookingRequestsPage.css';

const FILTERS = ['all', ...BOOKING_STATUSES];

function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function BookingRequestsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadBookings = async () => {
    try {
      const result = await getCaretakerBookings({ page: 1, pageSize: 100 });
      setBookings(result.bookings);
      setLoadError('');
    } catch (error) {
      setLoadError(error.message || 'Unable to load booking requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id, status) => {
    setIsUpdating(true);
    setActionError('');
    try {
      const updatedBooking = await updateBookingRequestStatus(id, status);
      setBookings((current) =>
        current.map((booking) => booking.id === id ? updatedBooking : booking),
      );
    } catch (error) {
      setActionError(error.message || 'Unable to update the booking status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredBookings =
    statusFilter === 'all'
      ? bookings
      : bookings.filter((booking) => booking.status === statusFilter);

  return (
    <div className="page-section">
      <header className="br-header">
        <div>
          <h1 className="page-header__title">Booking Requests</h1>
          <p>Review student package requests and update their status.</p>
        </div>
        <Badge variant="primary">{bookings.length} Total</Badge>
      </header>

      <Card
        title="Caretaker review"
        subtitle="Accept or reject incoming student package bookings."
      >
        {loading ? (
          <p role="status">Loading booking requests...</p>
        ) : loadError ? (
          <div>
            <p className="br-error" role="alert">{loadError}</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoading(true);
                loadBookings();
              }}
            >
              Retry
            </Button>
          </div>
        ) : (
          <>
            <div className="br-filters" role="group" aria-label="Filter bookings">
              {FILTERS.map((status) => (
                <button
                  type="button"
                  key={status}
                  className={`br-filter ${
                    statusFilter === status ? 'br-filter--active' : ''
                  }`}
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'all' ? 'All' : getBookingStatusLabel(status)}
                </button>
              ))}
            </div>

            {actionError && (
              <p className="br-error" role="alert">
                {actionError}
              </p>
            )}

            {filteredBookings.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title={
                  statusFilter === 'all'
                    ? 'No booking requests yet'
                    : `No ${statusFilter} bookings`
                }
                description="New student package requests will appear here."
              />
            ) : (
              <div className="br-list">
                {filteredBookings.map((booking) => (
                  <article className="br-booking" key={booking.id}>
                    <div className="br-booking__header">
                      <div>
                        <h2>{booking.studentName || 'Student'}</h2>
                        <p>
                          {booking.packageName} · {booking.durationMonths}{' '}
                          {booking.durationMonths === 1 ? 'month' : 'months'}
                        </p>
                      </div>
                      <Badge variant={getBookingStatusVariant(booking.status)} dot>
                        {getBookingStatusLabel(booking.status)}
                      </Badge>
                    </div>
                    <dl className="br-details">
                      <div>
                        <dt>Start date</dt>
                        <dd>{formatBookingDate(booking.startDate)}</dd>
                      </div>
                      <div>
                        <dt>End date</dt>
                        <dd>{formatBookingDate(booking.endDate)}</dd>
                      </div>
                      <div>
                        <dt>Estimated cost</dt>
                        <dd>{formatCurrency(booking.estimatedTotal)}</dd>
                      </div>
                    </dl>
                    {booking.status === 'pending' && (
                      <div className="br-actions">
                        <Button
                          variant="primary"
                          size="sm"
                          icon={Check}
                          disabled={isUpdating}
                          onClick={() => updateStatus(booking.id, 'accepted')}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={X}
                          disabled={isUpdating}
                          onClick={() => updateStatus(booking.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                    {booking.status === 'accepted' && (
                      <p className="br-next-step">
                        Accepted. No payment is processed through this platform.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
