import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Input } from '../components';
import { CARETAKERS_DIRECTORY } from '../data/caretakersDirectory';
import {
  createBookingRequest,
  formatBookingDate,
  getBookingStatusLabel,
  getBookingStatusVariant,
} from '../services/bookingService';
import './CaretakerPackageSelectionPage.css';

const DURATIONS = [1, 2, 3, 6, 9, 12];

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function addMonthsToDate(dateValue, months) {
  if (!dateValue) return '';
  const [year, month, day] = dateValue.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  date.setMonth(date.getMonth() + months);
  const lastDayOfMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  date.setDate(Math.min(day, lastDayOfMonth));
  const resultYear = date.getFullYear();
  const resultMonth = String(date.getMonth() + 1).padStart(2, '0');
  const resultDay = String(date.getDate()).padStart(2, '0');
  return `${resultYear}-${resultMonth}-${resultDay}`;
}

export function CaretakerPackageSelectionPage() {
  const { caretakerId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const caretaker = CARETAKERS_DIRECTORY.find((item) => item.id === caretakerId);
  const requestedPackageId = searchParams.get('packageId');
  const initialPackage =
    caretaker?.packages.find((item) => item.id === requestedPackageId) ||
    caretaker?.packages.find((item) => item.popular) ||
    caretaker?.packages[0];
  const today = getLocalDateString();
  const [selectedPackageId, setSelectedPackageId] = useState(
    initialPackage?.id || '',
  );
  const [duration, setDuration] = useState(1);
  const [startDate, setStartDate] = useState(today);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [submitError, setSubmitError] = useState('');

  if (!caretaker || !initialPackage) {
    return (
      <div className="page-section">
        <EmptyState
          icon={ShieldCheck}
          title="Caretaker package not found"
          description="The caretaker or package you selected may no longer be available."
          action={
            <Button
              variant="primary"
              icon={ArrowLeft}
              onClick={() => navigate('/explore-caretakers')}
            >
              Back to Explore Caretakers
            </Button>
          }
        />
      </div>
    );
  }

  const selectedPackage =
    caretaker.packages.find((item) => item.id === selectedPackageId) ||
    initialPackage;
  const totalPrice = selectedPackage.price * duration;
  const endDate = addMonthsToDate(startDate, duration);
  const preferredDay = searchParams.get('day');
  const preferredSlot = searchParams.get('slot');

  const handleSubmit = (event) => {
    event.preventDefault();
    try {
      const booking = createBookingRequest({
        caretakerId: caretaker.id,
        caretakerName: caretaker.name,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        durationMonths: duration,
        startDate,
        endDate,
        monthlyPrice: selectedPackage.price,
        estimatedTotal: totalPrice,
        preferredDay,
        preferredSlot,
      });
      setSubmittedBooking(booking);
      setSubmitError('');
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to save the booking request.',
      );
    }
  };

  if (submittedBooking) {
    return (
      <div className="page-section">
        <Card className="cps-confirmation">
          <CheckCircle2 size={42} aria-hidden="true" />
          <h1>Booking request submitted</h1>
          <Badge variant={getBookingStatusVariant(submittedBooking.status)} dot>
            {getBookingStatusLabel(submittedBooking.status)}
          </Badge>
          <dl className="cps-confirmation__details">
            <div>
              <dt>Caretaker</dt>
              <dd>{submittedBooking.caretakerName}</dd>
            </div>
            <div>
              <dt>Package duration</dt>
              <dd>
                {submittedBooking.durationMonths}{' '}
                {submittedBooking.durationMonths === 1 ? 'month' : 'months'}
              </dd>
            </div>
            <div>
              <dt>Start date</dt>
              <dd>{formatBookingDate(submittedBooking.startDate)}</dd>
            </div>
            <div>
              <dt>End date</dt>
              <dd>{formatBookingDate(submittedBooking.endDate)}</dd>
            </div>
            <div>
              <dt>Total estimated cost</dt>
              <dd>{formatCurrency(submittedBooking.estimatedTotal)}</dd>
            </div>
          </dl>
          <p>Your request is pending caretaker review. No payment has been taken.</p>
          <div className="cps-confirmation__actions">
            <Button
              variant="secondary"
              onClick={() => navigate('/explore-caretakers')}
            >
              Explore Caretakers
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/student-dashboard')}
            >
              View My Bookings
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="page-section cps-page">
      <Button
        variant="ghost"
        size="sm"
        icon={ArrowLeft}
        onClick={() => navigate(`/explore-caretakers/${caretaker.id}`)}
      >
        Back to {caretaker.name}
      </Button>

      <header className="cps-header">
        <div>
          <Badge variant="success" dot>
            <ShieldCheck size={13} aria-hidden="true" /> Verified Caretaker
          </Badge>
          <h1>Choose your care plan</h1>
          <p>
            Select a package, duration, and start date for care with{' '}
            <strong>{caretaker.name}</strong>.
          </p>
        </div>
      </header>

      <form className="cps-layout" onSubmit={handleSubmit}>
        <div className="stack-md">
          <Card
            title="1. Select a package"
            subtitle="Included services depend on the plan you choose"
          >
            <div className="cps-packages">
              {caretaker.packages.map((carePackage) => {
                const isSelected = carePackage.id === selectedPackage.id;
                return (
                  <button
                    className={`cps-package ${
                      isSelected ? 'cps-package--selected' : ''
                    }`}
                    key={carePackage.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedPackageId(carePackage.id)}
                  >
                    <span className="cps-package__head">
                      <span>
                        <strong>{carePackage.name}</strong>
                        {carePackage.popular && (
                          <Badge variant="primary">Most Popular</Badge>
                        )}
                      </span>
                      <span className="cps-package__price">
                        <strong>{formatCurrency(carePackage.price)}</strong>
                        <small>per month</small>
                      </span>
                    </span>
                    <span className="cps-services">
                      {carePackage.features.map((feature) => (
                        <span className="cps-service" key={feature}>
                          <Check size={15} aria-hidden="true" />
                          {feature}
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card
            title="2. Choose a duration"
            subtitle="The total is calculated as the monthly price multiplied by the number of months"
          >
            <div className="cps-durations" role="group" aria-label="Duration">
              {DURATIONS.map((months) => (
                <button
                  className={`cps-duration ${
                    duration === months ? 'cps-duration--selected' : ''
                  }`}
                  key={months}
                  type="button"
                  aria-pressed={duration === months}
                  onClick={() => setDuration(months)}
                >
                  <strong>{months}</strong>
                  <span>{months === 1 ? 'month' : 'months'}</span>
                  <small>{formatCurrency(selectedPackage.price * months)}</small>
                </button>
              ))}
            </div>
          </Card>

          <Card
            title="3. Select a start date"
            subtitle="Choose when you would like your care plan to begin"
          >
            <Input
              label="Care plan start date"
              type="date"
              min={today}
              value={startDate}
              required
              onChange={(event) => setStartDate(event.target.value)}
            />
          </Card>
        </div>

        <aside className="cps-summary">
          <Card
            title="Booking summary"
            subtitle="Review your selection before sending the request"
          >
            <div className="cps-summary__body">
              <div className="cps-summary__row">
                <span>Caretaker</span>
                <strong>{caretaker.name}</strong>
              </div>
              <div className="cps-summary__row">
                <span>Package</span>
                <strong>{selectedPackage.name}</strong>
              </div>
              <div className="cps-summary__row">
                <span>Duration</span>
                <strong>
                  {duration} {duration === 1 ? 'month' : 'months'}
                </strong>
              </div>
              <div className="cps-summary__row">
                <span>
                  <CalendarDays size={14} aria-hidden="true" /> Start date
                </span>
                <strong>
                  {startDate ? formatBookingDate(startDate) : 'Select a date'}
                </strong>
              </div>
              <div className="cps-summary__row">
                <span>End date</span>
                <strong>
                  {endDate ? formatBookingDate(endDate) : 'Select a date'}
                </strong>
              </div>
              {preferredDay && preferredSlot && (
                <div className="cps-summary__row">
                  <span>Preferred visit time</span>
                  <strong>
                    {preferredDay} · {preferredSlot}
                  </strong>
                </div>
              )}
              <div className="cps-summary__row">
                <span>Monthly price</span>
                <strong>{formatCurrency(selectedPackage.price)}</strong>
              </div>
              <div className="cps-summary__total">
                <span>
                  Total for {duration}{' '}
                  {duration === 1 ? 'month' : 'months'}
                </span>
                <strong>{formatCurrency(totalPrice)}</strong>
              </div>
              <p className="cps-summary__note">
                This is a booking request only. No payment is collected here.
              </p>
              {submitError && (
                <p className="cps-summary__error" role="alert">
                  {submitError}
                </p>
              )}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                icon={Sparkles}
              >
                Send Booking Request
              </Button>
            </div>
          </Card>
        </aside>
      </form>
    </div>
  );
}
