import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Languages,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
} from '../components';
import { caretakerService } from '../services/caretakerService';
import './CaretakerProfilePage.css';

export function CaretakerProfilePage() {
  const { caretakerId } = useParams();
  const navigate = useNavigate();
  const [caretaker, setCaretaker] = useState(null);
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    caretakerService
      .getById(caretakerId)
      .then(({ caretaker: result }) => {
        if (!active) return;
        setCaretaker(result);
        const firstDay = result.weeklyAvailability.find((day) => day.slots.length);
        setSelectedDay(firstDay?.day || result.weeklyAvailability[0]?.day || 'Mon');
        setSelectedSlot(firstDay?.slots[0] || '');
        setSelectedPackageId(
          result.packages.find((item) => item.popular)?.id ||
            result.packages[0]?.id ||
            '',
        );
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Unable to load this profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [caretakerId]);

  if (loading) {
    return <div className="page-section" role="status">Loading caretaker profile...</div>;
  }
  if (!caretaker) {
    return (
      <div className="page-section">
        <EmptyState
          icon={ShieldCheck}
          title="Caretaker profile not found"
          description={loadError || 'The caretaker profile may no longer be available.'}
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

  const activePackage =
    caretaker.packages.find((p) => p.id === selectedPackageId) ||
    caretaker.packages[0];

  const activeDayObj =
    caretaker.weeklyAvailability.find((d) => d.day === selectedDay) ||
    caretaker.weeklyAvailability[0];

  const openPackageSelection = () => {
    const query = new URLSearchParams({
      packageId: activePackage.id,
      day: selectedDay,
      slot: selectedSlot,
    });
    navigate(`/explore-caretakers/${caretaker.id}/packages?${query}`);
  };

  return (
    <div className="page-section">
      <div>
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate('/explore-caretakers')}
        >
          Back to Explore Caretakers
        </Button>
      </div>

      {/* ─── Profile Hero Card ─── */}
      <section className="cp-hero">
        <div className="cp-hero__main">
          <img
            src={caretaker.photo}
            alt={caretaker.name}
            className="cp-hero__photo"
          />

          <div className="cp-hero__info">
            <div className="cp-hero__title-row">
              <h2 className="cp-hero__name">{caretaker.name}</h2>
              {caretaker.verified && (
                <Badge variant="success" dot>
                  <ShieldCheck size={13} aria-hidden="true" /> Verified Companion
                </Badge>
              )}
            </div>

            <p className="cp-hero__headline">{caretaker.headline}</p>

            <div className="cp-hero__meta">
              <span>
                <MapPin size={15} aria-hidden="true" /> {caretaker.location} (
                {caretaker.neighborhood})
              </span>
              <span>
                <Briefcase size={15} aria-hidden="true" />{' '}
                {caretaker.experienceYears}+ years experience
              </span>
              <span>
                <Languages size={15} aria-hidden="true" />{' '}
                {caretaker.languages.join(', ')}
              </span>
              <span>
                <Star size={15} className="cp-star" aria-hidden="true" />{' '}
                <strong>{caretaker.rating.toFixed(1)}</strong> (
                {caretaker.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="cp-hero__cta">
          <div className="cp-hero__price">
            <small>Selected Package</small>
            <strong>
              ₹{activePackage.price.toLocaleString('en-IN')}
              <span>{activePackage.period}</span>
            </strong>
          </div>
          <Button
            variant="primary"
            size="lg"
            icon={Sparkles}
            onClick={openPackageSelection}
          >
            Book Now
          </Button>
        </div>
      </section>

      <div className="grid-asymmetric">
        {/* ─── Left Column ─── */}
        <div className="stack-md">
          <Card title="Introduction" subtitle="Personal background & approach">
            <p className="cp-intro">{caretaker.introduction}</p>
          </Card>

          <Card
            title="Services Offered"
            subtitle="Included support areas you can customize"
          >
            <ul className="cp-check-grid">
              {caretaker.services.map((service) => (
                <li key={service} className="cp-check-item">
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="Qualifications & Verification"
            subtitle="Credentials checked by CareCircle Trust & Safety"
          >
            <div className="cp-qual-grid">
              <div>
                <h3 className="cp-subhead">
                  <Award size={15} aria-hidden="true" /> Qualifications
                </h3>
                <ul className="cp-plain-list">
                  {caretaker.qualifications.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="cp-subhead">
                  <ShieldCheck size={15} aria-hidden="true" /> Verification Checks
                </h3>
                <ul className="cp-plain-list">
                  {caretaker.verificationDetails.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          {/* ─── Availability Calendar ─── */}
          <Card
            title="Availability Calendar"
            subtitle="Select a preferred day and time window for visits"
            action={
              <Badge variant="primary">
                <Calendar size={12} aria-hidden="true" /> {caretaker.availability}
              </Badge>
            }
          >
            <div className="cp-calendar">
              <div className="cp-days" role="tablist" aria-label="Days of week">
                {caretaker.weeklyAvailability.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    role="tab"
                    aria-selected={selectedDay === d.day}
                    className={`cp-day-btn ${
                      selectedDay === d.day ? 'cp-day-btn--active' : ''
                    }`}
                    onClick={() => {
                      setSelectedDay(d.day);
                      setSelectedSlot(d.slots[0] || '');
                    }}
                  >
                    {d.day}
                  </button>
                ))}
              </div>

              <div className="cp-slots">
                {activeDayObj.slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`cp-slot-btn ${
                      selectedSlot === slot ? 'cp-slot-btn--active' : ''
                    }`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* ─── Reviews ─── */}
          <Card
            title="Student & Parent Reviews"
            subtitle={`${caretaker.reviewCount} verified reviews`}
          >
            <div className="cp-reviews">
              {caretaker.reviews.map((rev) => (
                <article key={rev.id} className="cp-review">
                  <div className="cp-review__head">
                    <div className="cp-review__author">
                      <Avatar name={rev.author} size="sm" tone="teal" />
                      <div>
                        <strong>{rev.author}</strong>
                        <small>{rev.role}</small>
                      </div>
                    </div>
                    <div className="cp-review__meta">
                      <span className="cp-review__stars">
                        <Star size={14} className="cp-star" /> {rev.rating}
                      </span>
                      <small>{rev.date}</small>
                    </div>
                  </div>
                  <p className="cp-review__comment">"{rev.comment}"</p>
                </article>
              ))}
            </div>
          </Card>
        </div>

        {/* ─── Right Column: Monthly Packages ─── */}
        <div className="stack-md cp-sticky-col">
          <Card
            title="Monthly Packages"
            subtitle="Choose a care plan and book directly"
          >
            <div className="cp-packages">
              {caretaker.packages.map((pkg) => {
                const isSelected = pkg.id === activePackage.id;
                return (
                  <div
                    key={pkg.id}
                    className={`cp-pkg ${isSelected ? 'cp-pkg--selected' : ''}`}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPackageId(pkg.id);
                      }
                    }}
                  >
                    <div className="cp-pkg__top">
                      <div>
                        <strong className="cp-pkg__name">{pkg.name}</strong>
                        {pkg.popular && (
                          <Badge variant="primary">Most Popular</Badge>
                        )}
                      </div>
                      <div className="cp-pkg__price">
                        <strong>₹{pkg.price.toLocaleString('en-IN')}</strong>
                        <small>{pkg.period}</small>
                      </div>
                    </div>

                    <ul className="cp-pkg__features">
                      {pkg.features.map((feat) => (
                        <li key={feat}>
                          <Check size={14} aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <Button
                variant="primary"
                size="lg"
                fullWidth
                icon={Sparkles}
                onClick={openPackageSelection}
              >
                Book Now · ₹{activePackage.price.toLocaleString('en-IN')}/mo
              </Button>
            </div>
          </Card>
        </div>
      </div>

    </div>
  );
}
