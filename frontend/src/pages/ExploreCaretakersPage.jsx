import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Languages,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, EmptyState } from '../components';
import { CARETAKERS_DIRECTORY } from '../data/caretakersDirectory';
import './ExploreCaretakersPage.css';

const LOCATIONS = [
  'All',
  'Pune, Maharashtra',
  'Bangalore, Karnataka',
  'Chennai, Tamil Nadu',
  'Delhi NCR',
];

const LANGUAGES = ['All', 'English', 'Hindi', 'Marathi', 'Kannada', 'Tamil'];

const BUDGETS = [
  { value: 'all', label: 'Any Budget' },
  { value: 'under-2500', label: 'Under ₹2,500/mo' },
  { value: '2500-3500', label: '₹2,500 – ₹3,500/mo' },
  { value: 'over-3500', label: '₹3,500+/mo' },
];

const AVAILABILITIES = [
  'All',
  'Full-Time',
  'Morning & Evening',
  'Evening Visits',
  'Weekends & Evenings',
];

const EXPERIENCE_LEVELS = [
  { value: '0', label: 'Any Experience' },
  { value: '4', label: '4+ Years' },
  { value: '8', label: '8+ Years' },
  { value: '10', label: '10+ Years' },
];

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating-desc', label: 'Highest Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'exp-desc', label: 'Most Experienced' },
];

export function ExploreCaretakersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All');
  const [language, setLanguage] = useState('All');
  const [budget, setBudget] = useState('all');
  const [availability, setAvailability] = useState('All');
  const [minExperience, setMinExperience] = useState('0');
  const [sortBy, setSortBy] = useState('recommended');

  const resetFilters = () => {
    setSearch('');
    setLocation('All');
    setLanguage('All');
    setBudget('all');
    setAvailability('All');
    setMinExperience('0');
    setSortBy('recommended');
  };

  const filteredCaretakers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = CARETAKERS_DIRECTORY.filter((ct) => {
      const matchesQuery =
        !query ||
        ct.name.toLowerCase().includes(query) ||
        ct.headline.toLowerCase().includes(query) ||
        ct.location.toLowerCase().includes(query) ||
        ct.neighborhood.toLowerCase().includes(query) ||
        ct.languages.some((l) => l.toLowerCase().includes(query));

      const matchesLocation = location === 'All' || ct.location === location;
      const matchesLanguage =
        language === 'All' || ct.languages.includes(language);
      const matchesAvailability =
        availability === 'All' || ct.availability === availability;
      const matchesExperience =
        ct.experienceYears >= Number(minExperience || 0);

      let matchesBudget = true;
      if (budget === 'under-2500') matchesBudget = ct.startingPrice < 2500;
      else if (budget === '2500-3500')
        matchesBudget = ct.startingPrice >= 2500 && ct.startingPrice <= 3500;
      else if (budget === 'over-3500') matchesBudget = ct.startingPrice > 3500;

      return (
        matchesQuery &&
        matchesLocation &&
        matchesLanguage &&
        matchesAvailability &&
        matchesExperience &&
        matchesBudget
      );
    });

    const sorted = [...list];
    if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.startingPrice - b.startingPrice);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.startingPrice - a.startingPrice);
    } else if (sortBy === 'exp-desc') {
      sorted.sort((a, b) => b.experienceYears - a.experienceYears);
    }
    return sorted;
  }, [search, location, language, budget, availability, minExperience, sortBy]);

  return (
    <div className="page-section">
      <div className="page-header">
        <div className="page-header__meta">
          <h2 className="page-header__title">Explore Caretakers</h2>
          <p className="page-header__subtitle">
            Browse verified local companions by city, language, availability, and
            monthly budget.
          </p>
        </div>
        <div className="page-header__actions">
          <Badge variant="primary" dot>
            {filteredCaretakers.length} Verified Companions
          </Badge>
        </div>
      </div>

      {/* ─── Search, Filters & Sort Bar ─── */}
      <section className="ec-filter-panel" aria-label="Search and filter caretakers">
        <div className="ec-search-sort-row">
          <div className="ec-search-wrap">
            <Search className="ec-search-icon" size={17} aria-hidden="true" />
            <input
              type="search"
              className="ec-search-input"
              placeholder="Search by name, neighborhood, language, or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search caretakers"
            />
          </div>

          <div className="ec-sort-wrap">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <label htmlFor="ec-sort" className="sr-only">
              Sort caretakers
            </label>
            <select
              id="ec-sort"
              className="ec-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ec-filters-grid">
          <div className="ec-filter-field">
            <label htmlFor="ec-loc">Location</label>
            <select
              id="ec-loc"
              className="ec-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'All Cities' : loc}
                </option>
              ))}
            </select>
          </div>

          <div className="ec-filter-field">
            <label htmlFor="ec-lang">Language</label>
            <select
              id="ec-lang"
              className="ec-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'All' ? 'All Languages' : lang}
                </option>
              ))}
            </select>
          </div>

          <div className="ec-filter-field">
            <label htmlFor="ec-budget">Monthly Budget</label>
            <select
              id="ec-budget"
              className="ec-select"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            >
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="ec-filter-field">
            <label htmlFor="ec-avail">Availability</label>
            <select
              id="ec-avail"
              className="ec-select"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              {AVAILABILITIES.map((av) => (
                <option key={av} value={av}>
                  {av === 'All' ? 'Any Availability' : av}
                </option>
              ))}
            </select>
          </div>

          <div className="ec-filter-field">
            <label htmlFor="ec-exp">Experience</label>
            <select
              id="ec-exp"
              className="ec-select"
              value={minExperience}
              onChange={(e) => setMinExperience(e.target.value)}
            >
              {EXPERIENCE_LEVELS.map((exp) => (
                <option key={exp.value} value={exp.value}>
                  {exp.label}
                </option>
              ))}
            </select>
          </div>

          <div className="ec-filter-reset">
            <Button
              variant="ghost"
              size="sm"
              icon={RotateCcw}
              onClick={resetFilters}
            >
              Reset
            </Button>
          </div>
        </div>
      </section>

      {/* ─── Results Grid ─── */}
      {filteredCaretakers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No caretakers match these filters"
          description="Try broadening your budget, city, or language filter to see more verified companions."
          action={
            <Button variant="primary" onClick={resetFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <div className="ec-grid">
          {filteredCaretakers.map((ct) => (
            <article key={ct.id} className="ec-card">
              <div className="ec-card__top">
                <img
                  src={ct.photo}
                  alt={ct.name}
                  className="ec-card__photo"
                />
                <div className="ec-card__identity">
                  <div className="ec-card__name-row">
                    <h3 className="ec-card__name">{ct.name}</h3>
                    {ct.verified && (
                      <span
                        className="ec-verified-pill"
                        title="Background & ID Verified"
                      >
                        <ShieldCheck size={13} /> Verified
                      </span>
                    )}
                  </div>
                  <p className="ec-card__location">
                    <MapPin size={13} aria-hidden="true" /> {ct.location}
                  </p>
                  <div className="ec-card__rating">
                    <Star size={14} className="ec-star" />
                    <strong>{ct.rating.toFixed(1)}</strong>
                    <span>({ct.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>

              <p className="ec-card__headline">{ct.headline}</p>

              <div className="ec-card__meta-grid">
                <div className="ec-card__meta-item">
                  <Briefcase size={14} aria-hidden="true" />
                  <span>{ct.experienceYears}+ yrs exp</span>
                </div>
                <div className="ec-card__meta-item">
                  <Languages size={14} aria-hidden="true" />
                  <span>{ct.languages.join(', ')}</span>
                </div>
              </div>

              <div className="ec-card__tags">
                <Badge variant="primary">{ct.availability}</Badge>
                <Badge variant="neutral">{ct.neighborhood}</Badge>
              </div>

              <div className="ec-card__footer">
                <div className="ec-card__price">
                  <small>Starting from</small>
                  <strong>
                    ₹{ct.startingPrice.toLocaleString('en-IN')}
                    <span>/mo</span>
                  </strong>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/explore-caretakers/${ct.id}`)}
                >
                  View Profile <ArrowRight size={14} />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
