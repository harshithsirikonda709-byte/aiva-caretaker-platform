import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Globe,
  HandHeart,
  HeartPulse,
  LogIn,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Shield,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import './LandingPage.css';

/* ───────────────────────── Data ───────────────────────── */

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Caretakers', href: '#caretakers' },
  { label: 'Packages', href: '#packages' },
  { label: 'Safety', href: '#safety' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQs', href: '#faqs' },
];

const STATS = [
  { value: '5,000+', label: 'Students Supported' },
  { value: '1,200+', label: 'Verified Caretakers' },
  { value: '50+', label: 'Cities Covered' },
  { value: '4.9★', label: 'Average Rating' },
];

const STEPS = [
  {
    num: '01',
    icon: Search,
    title: 'Tell Us Your Needs',
    desc: 'Share your city, preferences, dietary needs, and schedule. Our matching engine finds the right companion near your college or PG.',
  },
  {
    num: '02',
    icon: UserCheck,
    title: 'Meet Your Caretaker',
    desc: 'Browse verified profiles with photos, ratings, and reviews. Video-call your top match before committing — no obligations.',
  },
  {
    num: '03',
    icon: HandHeart,
    title: 'Feel at Home, Anywhere',
    desc: 'From home-cooked meals to medical emergencies, your dedicated caretaker is a call away — like having family in every city.',
  },
];

const CARETAKERS = [
  {
    name: 'Sunita Sharma',
    location: 'Pune, Maharashtra',
    specialty: 'Home Meals & Emotional Support',
    rating: 4.9,
    reviews: 142,
    img: null,
    initials: 'SS',
    tags: ['Vegetarian Cooking', 'Hindi & Marathi', 'Morning Visits'],
    bio: '"I treat every student like my own child. Good food and a kind word can cure any homesickness."',
  },
  {
    name: "Margaret D'Souza",
    location: 'Bangalore, Karnataka',
    specialty: 'Medical Escort & Daily Check-ins',
    rating: 4.8,
    reviews: 98,
    img: null,
    initials: 'MD',
    tags: ['First-Aid Certified', 'English & Kannada', 'Flexible Hours'],
    bio: '"Being there when a student feels unwell — that\'s what matters most. No one should face a hospital visit alone."',
  },
  {
    name: 'Rajesh Iyer',
    location: 'Chennai, Tamil Nadu',
    specialty: 'Errand Assistance & Mentorship',
    rating: 4.9,
    reviews: 117,
    img: null,
    initials: 'RI',
    tags: ['Retired Teacher', 'Tamil & English', 'Weekend Availability'],
    bio: '"I help students navigate a new city — from finding the best tiffin shops to sorting out documents at the bank."',
  },
];

const PACKAGES = [
  {
    name: 'Starter',
    price: '₹1,499',
    period: '/month',
    desc: 'For students who want a safety net and occasional check-ins.',
    features: [
      '2 weekly check-in calls',
      'Emergency contact on file',
      'Chat support during daytime',
      'City essentials guide',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Companion',
    price: '₹3,499',
    period: '/month',
    desc: 'The most popular plan — a dedicated caretaker who truly knows you.',
    features: [
      'Dedicated local caretaker',
      'Daily wellness check-ins',
      '4 home-cooked meal deliveries/week',
      'Medical & errand accompaniment',
      'Parent dashboard access',
      '24/7 emergency line',
    ],
    cta: 'Choose Companion',
    popular: true,
  },
  {
    name: 'Family Circle',
    price: '₹5,999',
    period: '/month',
    desc: 'Complete peace of mind — for parents who want it all covered.',
    features: [
      'Everything in Companion',
      'Weekly home-cooked meal plan (7 days)',
      'Apartment & laundry coordination',
      'Monthly wellness report to parents',
      'Priority caretaker matching',
      'Dedicated family liaison manager',
    ],
    cta: 'Go Premium',
    popular: false,
  },
];

const SAFETY_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Background Verified',
    desc: 'Every caretaker passes Aadhaar verification, police clearance, and a multi-step interview process before joining CareCircle.',
  },
  {
    icon: Star,
    title: 'Community Rated',
    desc: 'Real reviews from real students. Ratings are never hidden — browse honest feedback before choosing your companion.',
  },
  {
    icon: Phone,
    title: '24/7 Emergency Line',
    desc: 'Round-the-clock support for medical emergencies, safety concerns, or anything urgent. We pick up — always.',
  },
  {
    icon: Globe,
    title: 'Parent Dashboard',
    desc: 'Parents get their own login to view check-in history, caretaker details, and wellness summaries — full transparency, zero micromanaging.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'Moving to Pune for engineering was terrifying. Sunita aunty made it feel like home. She\'d bring rajma-chawal on bad days and sit with me at the clinic when I had dengue. My mom sleeps peacefully now.',
    name: 'Arjun Mehra',
    detail: 'B.Tech, MIT Pune · From Dehradun',
    rating: 5,
  },
  {
    quote: "I never thought a \"caretaker app\" would mean this much. Margaret ma'am not only helps with groceries but actually listens when college gets overwhelming. She's the family I found in Bangalore.",
    name: 'Priya Nambiar',
    detail: 'MBA, Christ University · From Kochi',
    rating: 5,
  },
  {
    quote: 'As a parent, I was worried sick sending my daughter to Chennai alone. The parent dashboard and weekly reports from Rajesh sir gave us real peace of mind. Worth every rupee.',
    name: 'Kavitha Sundaram',
    detail: 'Parent · Daughter studying at Anna University',
    rating: 5,
  },
];

const FAQS = [
  {
    q: 'How are caretakers verified?',
    a: 'Every caretaker goes through government ID verification (Aadhaar/PAN), a police background check, in-person interviews, and a trial period with supervisor oversight. Only 1 in 8 applicants are accepted.',
  },
  {
    q: 'Can I change my caretaker if it\'s not a good fit?',
    a: 'We offer a free rematch within the first 7 days. After that, you can request a switch anytime — we\'ll transition you to a new companion within 48 hours.',
  },
  {
    q: 'Is this only for college students?',
    a: 'While CareCircle was built for students living away from home, we also serve working professionals, elderly individuals, and anyone who needs trusted local support in a new city.',
  },
  {
    q: 'What happens in a medical emergency?',
    a: 'Call our 24/7 emergency line. If your caretaker is on shift, they\'ll accompany you immediately. We also coordinate with local hospitals and notify your emergency contacts in real time.',
  },
  {
    q: 'Do my parents get updates?',
    a: 'With your consent, parents get access to a read-only dashboard showing check-in history, caretaker notes, and monthly wellness summaries — no location tracking, full respect for your privacy.',
  },
  {
    q: 'Can I pause or cancel my subscription?',
    a: 'Yes. You can pause for up to 2 months (great for semester breaks) or cancel anytime with 7 days\' notice. No lock-in contracts, ever.',
  },
];

const FOOTER_COLS = [
  {
    title: 'Platform',
    links: ['How It Works', 'Browse Caretakers', 'Monthly Packages', 'Safety Standards', 'Parent Dashboard'],
  },
  {
    title: 'Company',
    links: ['About Us', 'Careers', 'Blog', 'Press', 'Contact'],
  },
  {
    title: 'Support',
    links: ['Help Center', 'Community Guidelines', 'Privacy Policy', 'Terms of Service', 'Become a Caretaker'],
  },
];

const CURRENT_YEAR = new Date().getFullYear();

/* ───────────────────────── Component ───────────────────────── */

export function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) =>
    setOpenFaq((prev) => (prev === index ? null : index));

  return (
    <div className="lp">
      {/* ─── Navbar ─── */}
      <nav className="lp-nav">
        <div className="lp-nav__inner">
          <a href="#" className="lp-nav__brand">
            <span className="lp-nav__logo-icon" aria-hidden="true">
              <HeartPulse size={22} />
            </span>
            <span className="lp-nav__logo-text">CareCircle</span>
          </a>

          <ul className="lp-nav__links">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="lp-nav__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="lp-nav__actions">
            <button
              type="button"
              className="lp-btn lp-btn--ghost lp-btn--sm"
              onClick={() => navigate('/login')}
            >
              <LogIn size={16} /> Login
            </button>
            <button
              type="button"
              className="lp-btn lp-btn--primary lp-btn--sm"
              onClick={() => navigate('/register/student')}
            >
              Find Your Companion
            </button>
          </div>

          <button
            type="button"
            className="lp-nav__hamburger"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </nav>

      {/* ─── Mobile Drawer ─── */}
      {mobileMenuOpen && (
        <div className="lp-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <aside
            className="lp-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lp-drawer__head">
              <span className="lp-nav__logo-text">CareCircle</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <ul className="lp-drawer__links">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="lp-drawer__link"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="lp-drawer__actions">
              <button
                type="button"
                className="lp-btn lp-btn--outline lp-btn--full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
              >
                <LogIn size={16} /> Login
              </button>
              <button
                type="button"
                className="lp-btn lp-btn--primary lp-btn--full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/register/student');
                }}
              >
                Find Your Companion
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ─── Hero ─── */}
      <section className="lp-hero">
        <div className="lp-hero__glow" aria-hidden="true" />
        <div className="lp-hero__inner">
          <div className="lp-hero__content">
            <span className="lp-pill">
              <Zap size={14} /> Trusted by 5,000+ students across India
            </span>
            <h1 className="lp-hero__title">
              Never Feel <span className="lp-gradient-text">Alone.</span>
            </h1>
            <p className="lp-hero__subtitle">
              Studying in a new city, far from home? CareCircle connects you with
              verified local companions and caretakers who provide home-cooked meals,
              medical support, daily check-ins, and the warmth of family — so your
              parents never have to worry.
            </p>
            <div className="lp-hero__cta-row">
              <button
                type="button"
                className="lp-btn lp-btn--primary lp-btn--lg"
                onClick={() => navigate('/register/student')}
              >
                <Search size={18} /> Find Your Companion
              </button>
              <a href="#how-it-works" className="lp-btn lp-btn--outline lp-btn--lg">
                See How It Works <ArrowRight size={18} />
              </a>
            </div>
          </div>
          <div className="lp-hero__visual">
            <div className="lp-hero__card lp-hero__card--1">
              <div className="lp-hero__card-icon"><HandHeart size={28} /></div>
              <strong>Dedicated Companion</strong>
              <small>Someone who knows your name, your allergies, and your mom's phone number.</small>
            </div>
            <div className="lp-hero__card lp-hero__card--2">
              <div className="lp-hero__card-icon"><Clock size={28} /></div>
              <strong>24/7 Emergency Access</strong>
              <small>Hospital runs at 2 AM? Your caretaker is one call away.</small>
            </div>
            <div className="lp-hero__card lp-hero__card--3">
              <div className="lp-hero__card-icon"><BookOpen size={28} /></div>
              <strong>Parent Peace of Mind</strong>
              <small>Real-time dashboard and weekly reports for your family.</small>
            </div>
          </div>
        </div>
        <div className="lp-stats">
          {STATS.map((stat) => (
            <div key={stat.label} className="lp-stats__item">
              <span className="lp-stats__value">{stat.value}</span>
              <span className="lp-stats__label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="lp-section" id="how-it-works">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><Users size={14} /> Simple Process</span>
            <h2 className="lp-section-title">
              How CareCircle <span className="lp-gradient-text">Works</span>
            </h2>
            <p className="lp-section-desc">
              Three simple steps from feeling alone to feeling at home — no matter which city you're in.
            </p>
          </div>
          <div className="lp-steps">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="lp-step">
                  <div className="lp-step__num">{step.num}</div>
                  <div className="lp-step__icon"><Icon size={28} /></div>
                  <h3 className="lp-step__title">{step.title}</h3>
                  <p className="lp-step__desc">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Featured Caretakers ─── */}
      <section className="lp-section lp-section--alt" id="caretakers">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><HeartPulse size={14} /> Meet Your People</span>
            <h2 className="lp-section-title">
              Featured <span className="lp-gradient-text">Caretakers</span>
            </h2>
            <p className="lp-section-desc">
              Real people, real warmth. Each caretaker is hand-picked, background-verified, and rated by students like you.
            </p>
          </div>
          <div className="lp-caretakers">
            {CARETAKERS.map((ct) => (
              <div key={ct.name} className="lp-ct-card">
                <div className="lp-ct-card__top">
                  <div className="lp-ct-card__avatar">{ct.initials}</div>
                  <div>
                    <h3 className="lp-ct-card__name">{ct.name}</h3>
                    <p className="lp-ct-card__loc">
                      <MapPin size={13} /> {ct.location}
                    </p>
                  </div>
                </div>
                <p className="lp-ct-card__specialty">{ct.specialty}</p>
                <div className="lp-ct-card__rating">
                  <Star size={15} className="lp-star-filled" />
                  <strong>{ct.rating}</strong>
                  <span>({ct.reviews} reviews)</span>
                </div>
                <div className="lp-ct-card__tags">
                  {ct.tags.map((tag) => (
                    <span key={tag} className="lp-tag">{tag}</span>
                  ))}
                </div>
                <blockquote className="lp-ct-card__bio">{ct.bio}</blockquote>
                <button type="button" className="lp-btn lp-btn--soft lp-btn--full lp-btn--sm">
                  <MessageCircle size={15} /> Request Introduction
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Monthly Packages ─── */}
      <section className="lp-section" id="packages">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><Zap size={14} /> Plans That Fit</span>
            <h2 className="lp-section-title">
              Monthly <span className="lp-gradient-text">Packages</span>
            </h2>
            <p className="lp-section-desc">
              Choose the level of care that fits your life. All plans include our safety guarantee and can be paused or cancelled anytime.
            </p>
          </div>
          <div className="lp-packages">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.name}
                className={`lp-pkg-card ${pkg.popular ? 'lp-pkg-card--popular' : ''}`}
              >
                {pkg.popular && <span className="lp-pkg-card__badge">Most Popular</span>}
                <h3 className="lp-pkg-card__name">{pkg.name}</h3>
                <div className="lp-pkg-card__price">
                  <span className="lp-pkg-card__amount">{pkg.price}</span>
                  <span className="lp-pkg-card__period">{pkg.period}</span>
                </div>
                <p className="lp-pkg-card__desc">{pkg.desc}</p>
                <ul className="lp-pkg-card__features">
                  {pkg.features.map((f) => (
                    <li key={f}>
                      <Check size={16} className="lp-pkg-check" /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`lp-btn lp-btn--full ${pkg.popular ? 'lp-btn--primary' : 'lp-btn--outline'
                    }`}
                >
                  {pkg.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Safety ─── */}
      <section className="lp-section lp-section--alt" id="safety">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><Shield size={14} /> Your Safety First</span>
            <h2 className="lp-section-title">
              Built on <span className="lp-gradient-text">Trust</span>
            </h2>
            <p className="lp-section-desc">
              We know you're trusting us with someone you love. Here's how we earn it — every single day.
            </p>
          </div>
          <div className="lp-safety-grid">
            {SAFETY_FEATURES.map((sf) => {
              const Icon = sf.icon;
              return (
                <div key={sf.title} className="lp-safety-card">
                  <div className="lp-safety-card__icon"><Icon size={24} /></div>
                  <h3 className="lp-safety-card__title">{sf.title}</h3>
                  <p className="lp-safety-card__desc">{sf.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="lp-section" id="testimonials">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><MessageCircle size={14} /> Real Stories</span>
            <h2 className="lp-section-title">
              What Our <span className="lp-gradient-text">Community</span> Says
            </h2>
            <p className="lp-section-desc">
              Hear from students and parents who found their circle.
            </p>
          </div>
          <div className="lp-testimonials">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="lp-test-card">
                <div className="lp-test-card__stars">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={16} className="lp-star-filled" />
                  ))}
                </div>
                <blockquote className="lp-test-card__quote">"{t.quote}"</blockquote>
                <div className="lp-test-card__author">
                  <div className="lp-test-card__avatar">
                    {t.name.split(' ').map((w) => w[0]).join('')}
                  </div>
                  <div>
                    <strong>{t.name}</strong>
                    <small>{t.detail}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQs ─── */}
      <section className="lp-section lp-section--alt" id="faqs">
        <div className="lp-container lp-container--narrow">
          <div className="lp-section-header">
            <span className="lp-pill lp-pill--outline"><BookOpen size={14} /> Have Questions?</span>
            <h2 className="lp-section-title">
              Frequently Asked <span className="lp-gradient-text">Questions</span>
            </h2>
          </div>
          <div className="lp-faqs">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className={`lp-faq ${openFaq === idx ? 'lp-faq--open' : ''}`}
              >
                <button
                  type="button"
                  className="lp-faq__q"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={openFaq === idx}
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className="lp-faq__chevron" />
                </button>
                <div className="lp-faq__a-wrap">
                  <p className="lp-faq__a">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="lp-cta-banner">
        <div className="lp-container">
          <div className="lp-cta-banner__inner">
            <h2 className="lp-cta-banner__title">
              Your new city doesn't have to feel foreign.
            </h2>
            <p className="lp-cta-banner__desc">
              Join 5,000+ students who already found their local family through CareCircle.
            </p>
            <div className="lp-cta-banner__actions">
              <button
                type="button"
                className="lp-btn lp-btn--white lp-btn--lg"
                onClick={() => navigate('/register/student')}
              >
                <Search size={18} /> Find Your Companion
              </button>
              <button
                type="button"
                className="lp-btn lp-btn--glass lp-btn--lg"
                onClick={() => navigate('/login')}
              >
                <LogIn size={18} /> Login
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer__top">
            <div className="lp-footer__brand">
              <div className="lp-footer__logo-row">
                <span className="lp-nav__logo-icon" aria-hidden="true">
                  <HeartPulse size={22} />
                </span>
                <span className="lp-nav__logo-text">CareCircle</span>
              </div>
              <p className="lp-footer__tagline">
                Trusted companions for students living away from home. Because no one
                should navigate a new city alone.
              </p>
            </div>
            {FOOTER_COLS.map((col) => (
              <div key={col.title} className="lp-footer__col">
                <h4 className="lp-footer__col-title">{col.title}</h4>
                <ul>
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="lp-footer__link">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="lp-footer__bottom">
            <span>© {CURRENT_YEAR} CareCircle. All rights reserved.</span>
            <span>Made with ❤️ for students far from home.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
