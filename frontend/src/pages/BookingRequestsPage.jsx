import { useState } from 'react';
import { CalendarDays, Check, X } from 'lucide-react';
import { Badge, Button, Card, EmptyState } from '../components';
import {
  BOOKING_STATUSES,
  formatBookingDate,
  getBookingStatusLabel,
  getBookingStatusVariant,
  readBookingRequests,
  updateBookingRequestStatus,
} from '../services/bookingService';
import './BookingRequestsPage.css';

const FILTERS = ['all', ...BOOKING_STATUSES];

function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function getInitialBookingState() {
  try {
    return { bookings: readBookingRequests(), error: '' };
  } catch (error) {
    return {
      bookings: [],
      error:
        error instanceof Error
          ? error.message
          : 'Unable to load booking requests.',
    };
  }
}

export function BookingRequestsPage() {
  const [initialState] = useState(getInitialBookingState);
  const [bookings, setBookings] = useState(initialState.bookings);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadError] = useState(initialState.error);
  const [actionError, setActionError] = useState('');

  const updateStatus = (id, status) => {
    try {
      setBookings(updateBookingRequestStatus(id, status));
      setActionError('');
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to update the booking status.',
      );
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
        subtitle="Accept a request to let the student confirm it, or reject it."
      >
        {loadError ? (
          <p className="br-error" role="alert">
            {loadError}
          </p>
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
                        <h2>{booking.caretakerName}</h2>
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
                          onClick={() => updateStatus(booking.id, 'accepted')}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={X}
                          onClick={() => updateStatus(booking.id, 'rejected')}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                    {booking.status === 'accepted' && (
                      <p className="br-next-step">
                        Waiting for the student to confirm this booking.
                      </p>
                    )}
                    {booking.status === 'confirmed' && (
                      <p className="br-next-step">
                        Confirmed by the student. No payment has been collected.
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
