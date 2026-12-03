import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  GraduationCap,
  MessageSquareWarning,
  Search,
  ShieldCheck,
  Star,
  Users,
  UserRoundX,
  X,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, EmptyState } from '../components';
import { adminService } from '../services/adminService';
import { caretakerService } from '../services/caretakerService';
import './AdminDashboardPage.css';

const SECTIONS = [
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'caretakers', label: 'Caretaker verification', icon: ShieldCheck },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
  { id: 'reviews', label: 'Reviews', icon: Star },
];

const FILTERS = {
  students: ['All', 'Active', 'Suspended'],
  caretakers: ['All', 'Pending', 'In review', 'Needs info', 'Verified', 'Rejected'],
  bookings: ['All', 'Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'],
  complaints: ['All', 'Open', 'In review', 'Resolved', 'Dismissed'],
  reviews: ['All', 'Published', 'Flagged'],
};

const STATUS_VARIANTS = {
  Active: 'success',
  Suspended: 'danger',
  Verified: 'success',
  Pending: 'warning',
  'In review': 'info',
  'Needs info': 'warning',
  Accepted: 'success',
  Completed: 'success',
  Cancelled: 'neutral',
  Open: 'danger',
  Resolved: 'success',
  Dismissed: 'neutral',
  Published: 'success',
  Flagged: 'warning',
  High: 'danger',
  Normal: 'neutral',
  Low: 'neutral',
  Urgent: 'danger',
  Rejected: 'danger',
};

const PREVIEW_STUDENTS = [
  { id: 'preview-student-1', name: 'Aarav Sharma', email: 'aarav@example.com', joined: 'Dec 1, 2026', bookings: 2, status: 'Active' },
  { id: 'preview-student-2', name: 'Maya Patel', email: 'maya@example.com', joined: 'Nov 28, 2026', bookings: 1, status: 'Active' },
  { id: 'preview-student-3', name: 'Riya Das', email: 'riya@example.com', joined: 'Nov 22, 2026', bookings: 0, status: 'Suspended' },
];
const PREVIEW_CARETAKERS = [
  {
    id: 'preview-caretaker-1',
    name: 'Anita Rao',
    city: 'Pune',
    experience: '—',
    checks: '1 document',
    submitted: 'Dec 1, 2026',
    status: 'In review',
    documents: [
      { id: 'preview-document-1', type: 'GOVERNMENT_ID', status: 'PENDING', originalFileName: 'identity-document.pdf' },
    ],
  },
  {
    id: 'preview-caretaker-2',
    name: 'Imran Khan',
    city: 'Mumbai',
    experience: '—',
    checks: '1 document',
    submitted: 'Nov 29, 2026',
    status: 'Verified',
    documents: [
      { id: 'preview-document-2', type: 'CERTIFICATION', status: 'VERIFIED', originalFileName: 'care-certificate.pdf' },
    ],
  },
];
const PREVIEW_BOOKINGS = [
  { id: 'preview-booking-1', student: 'Aarav Sharma', caretaker: 'Anita Rao', plan: 'Companion Care', date: 'Dec 2, 2026', amount: 9000, status: 'Pending' },
  { id: 'preview-booking-2', student: 'Maya Patel', caretaker: 'Imran Khan', plan: 'Weekly Support', date: 'Nov 30, 2026', amount: 12000, status: 'Accepted' },
];
const PREVIEW_COMPLAINTS = [
  { id: 'preview-case-1', reporter: 'Maya Patel', subject: 'Scheduling concern', filed: 'Dec 1, 2026', priority: 'Normal', status: 'Open' },
];
const PREVIEW_REVIEWS = [
  { id: 'preview-review-1', student: 'Aarav Sharma', caretaker: 'Imran Khan', text: 'Helpful and punctual support.', rating: 5, date: 'Dec 1, 2026', status: 'Published' },
];
const PREVIEW_STATS = {
  students: { total: 3, active: 2 },
  caretakers: { total: 2, verification: { VERIFIED: 1 } },
  bookings: { total: 2, byStatus: { PENDING: 1, ACCEPTED: 1 } },
  complaints: { open: 1 },
};

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function mapVerificationStatus(status) {
  return {
    PENDING: 'Pending',
    IN_REVIEW: 'In review',
    NEEDS_INFO: 'Needs info',
    VERIFIED: 'Verified',
    REJECTED: 'Rejected',
  }[status] || status;
}

function mapComplaintStatus(status) {
  return {
    OPEN: 'Open',
    IN_REVIEW: 'In review',
    RESOLVED: 'Resolved',
    DISMISSED: 'Dismissed',
  }[status] || status;
}

function mapComplaintPriority(priority) {
  return priority.charAt(0) + priority.slice(1).toLowerCase();
}

function mapBookingStatus(status) {
  return {
    PENDING: 'Pending',
    ACCEPTED: 'Accepted',
    REJECTED: 'Rejected',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  }[status] || status;
}

function StatusBadge({ status }) {
  return (
    <Badge variant={STATUS_VARIANTS[status] || 'neutral'} dot>
      {status}
    </Badge>
  );
}

function TableToolbar({ query, onQueryChange, filter, onFilterChange, options }) {
  return (
    <div className="ad-toolbar">
      <label className="ad-search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search records..."
          aria-label="Search records"
        />
      </label>
      <label className="ad-filter">
        <span className="sr-only">Filter by status</span>
        <select value={filter} onChange={(event) => onFilterChange(event.target.value)}>
          {options.map((option) => (
            <option key={option} value={option}>{option === 'All' ? 'All statuses' : option}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

function TableFrame({ headers, children }) {
  return (
    <div className="ad-table-wrap">
      <table className="ad-table">
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function AdminDashboardPage({ previewMode = false }) {
  const [section, setSection] = useState('students');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [students, setStudents] = useState(previewMode ? PREVIEW_STUDENTS : []);
  const [caretakers, setCaretakers] = useState(previewMode ? PREVIEW_CARETAKERS : []);
  const [bookings, setBookings] = useState(previewMode ? PREVIEW_BOOKINGS : []);
  const [complaints, setComplaints] = useState(previewMode ? PREVIEW_COMPLAINTS : []);
  const [reviews, setReviews] = useState(previewMode ? PREVIEW_REVIEWS : []);
  const [dashboardStats, setDashboardStats] = useState(previewMode ? PREVIEW_STATS : null);
  const [loading, setLoading] = useState(!previewMode);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const loadAdminData = useCallback(async () => {
    try {
      const [
        dashboardResult,
        studentResult,
        caretakerResult,
        bookingResult,
        complaintResult,
        reviewResult,
      ] = await Promise.all([
        adminService.getDashboard(),
        adminService.getStudents({ page: 1, pageSize: 100 }),
        adminService.getCaretakers({ limit: 100 }),
        adminService.getBookings({ page: 1, pageSize: 100 }),
        adminService.getComplaints({ page: 1, pageSize: 100 }),
        adminService.getReviews({ page: 1, pageSize: 100 }),
      ]);
      setLoadError('');
      setDashboardStats(dashboardResult.stats);
      setStudents(
        studentResult.students.map((student) => ({
          ...student,
          joined: formatDate(student.createdAt),
          bookings: student.bookingCount,
          status: student.isActive ? 'Active' : 'Suspended',
        })),
      );
      setCaretakers(
        caretakerResult.caretakers.map((caretaker) => ({
          ...caretaker,
          experience: '—',
          checks: `${caretaker.documentCount} document${caretaker.documentCount === 1 ? '' : 's'}`,
          submitted: formatDate(caretaker.createdAt),
          documents: caretaker.documents || [],
          status: mapVerificationStatus(caretaker.verificationStatus),
        })),
      );
      setBookings(
        bookingResult.bookings.map((booking) => ({
          ...booking,
          student: booking.student.name,
          caretaker: booking.caretaker.name,
          plan: booking.packageName,
          date: formatDate(booking.createdAt),
          amount: Number(booking.estimatedTotalPrice),
          status: mapBookingStatus(booking.status),
        })),
      );
      setComplaints(
        complaintResult.complaints.map((complaint) => ({
          ...complaint,
          reporter: complaint.student.name,
          filed: formatDate(complaint.createdAt),
          priority: mapComplaintPriority(complaint.priority),
          status: mapComplaintStatus(complaint.status),
        })),
      );
      setReviews(
        reviewResult.reviews.map((review) => ({
          ...review,
          student: review.studentName,
          caretaker: review.caretakerName,
          text: review.comment || '',
          date: formatDate(review.createdAt),
          status: review.isVisible ? 'Published' : 'Flagged',
        })),
      );
    } catch (error) {
      setLoadError(error.message || 'Unable to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!previewMode) loadAdminData();
  }, [loadAdminData, previewMode]);

  const records = {
    students,
    caretakers,
    bookings,
    complaints,
    reviews,
  }[section];

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return records.filter((record) => {
      const matchesStatus = filter === 'All' || record.status === filter;
      const searchableText = Object.values(record).join(' ').toLowerCase();
      return matchesStatus && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [records, query, filter]);

  const selectSection = (nextSection) => {
    setSection(nextSection);
    setQuery('');
    setFilter('All');
  };

  const applyAction = async (id, request, update) => {
    setUpdatingId(id);
    setActionError('');
    try {
      const updatedRecord = await request();
      update(updatedRecord);
    } catch (error) {
      setActionError(error.message || 'Unable to complete this admin action.');
    } finally {
      setUpdatingId('');
    }
  };

  const suspendStudent = (student) =>
    applyAction(
      student.id,
      async () => {
        if (previewMode) {
          return {
            ...student,
            status: student.status === 'Active' ? 'Suspended' : 'Active',
          };
        }
        await adminService.setUserActive(student.id, student.status !== 'Active');
        return { ...student, status: student.status === 'Active' ? 'Suspended' : 'Active' };
      },
      (updated) => setStudents((current) => current.map((item) => item.id === student.id ? updated : item)),
    );

  const setCaretakerStatus = (caretaker, status) =>
    applyAction(
      caretaker.id,
      async () => {
        if (previewMode) {
          return { ...caretaker, status };
        }
        const result = await adminService.setCaretakerVerification(
          caretaker.id,
          status === 'Verified' ? 'VERIFIED' : 'NEEDS_INFO',
        );
        return { ...caretaker, status: mapVerificationStatus(result.profile.verificationStatus) };
      },
      (updated) => setCaretakers((current) => current.map((item) => item.id === caretaker.id ? updated : item)),
    );

  const setDocumentStatus = (caretaker, document, status) =>
    applyAction(
      document.id,
      async () => {
        if (previewMode) {
          return {
            ...caretaker,
            documents: caretaker.documents.map((item) =>
              item.id === document.id
                ? { ...item, status: status === 'Verified' ? 'VERIFIED' : 'REJECTED' }
                : item,
            ),
          };
        }
        await adminService.setDocumentStatus(
          document.id,
          status === 'Verified' ? 'VERIFIED' : 'REJECTED',
        );
        return {
          ...caretaker,
          documents: caretaker.documents.map((item) =>
            item.id === document.id
              ? { ...item, status: status === 'Verified' ? 'VERIFIED' : 'REJECTED' }
              : item,
          ),
        };
      },
      (updated) => setCaretakers((current) => current.map((item) => item.id === caretaker.id ? updated : item)),
    );

  const downloadDocument = async (document) => {
    if (previewMode) {
      setActionError('Document downloads are unavailable in preview mode.');
      return;
    }
    try {
      const file = await caretakerService.downloadDocument(document.id);
      const url = window.URL.createObjectURL(file);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.originalFileName;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setActionError(error.message || 'Unable to download this document.');
    }
  };

  const cancelBooking = (booking) =>
    applyAction(
      booking.id,
      async () => {
        if (previewMode) {
          return { ...booking, status: 'Cancelled' };
        }
        const result = await adminService.setBookingStatus(booking.id, 'CANCELLED');
        return { ...booking, status: mapBookingStatus(result.booking.status) };
      },
      (updated) => setBookings((current) => current.map((item) => item.id === booking.id ? updated : item)),
    );

  const updateComplaintStatus = (complaint, status) =>
    applyAction(
      complaint.id,
      async () => {
        if (previewMode) {
          return { ...complaint, status };
        }
        const result = await adminService.updateComplaint(complaint.id, {
          status: status === 'In review' ? 'IN_REVIEW' : status.toUpperCase(),
        });
        return { ...complaint, status: mapComplaintStatus(result.complaint.status) };
      },
      (updated) => setComplaints((current) => current.map((item) => item.id === complaint.id ? updated : item)),
    );

  const toggleReviewVisibility = (review) =>
    applyAction(
      review.id,
      async () => {
        if (previewMode) {
          return {
            ...review,
            status: review.status === 'Published' ? 'Flagged' : 'Published',
          };
        }
        const result = await adminService.setReviewVisibility(
          review.id,
          review.status !== 'Published',
        );
        return { ...review, status: result.review.isVisible ? 'Published' : 'Flagged' };
      },
      (updated) => setReviews((current) => current.map((item) => item.id === review.id ? updated : item)),
    );

  const verifiedCaretakers = dashboardStats?.caretakers.verification.VERIFIED || 0;
  const openComplaints = dashboardStats?.complaints.open || 0;
  const activeStudents = dashboardStats?.students.active || 0;
  const totalBookings = dashboardStats?.bookings.total || 0;
  const bookingStatusRows = Object.entries(dashboardStats?.bookings.byStatus || {}).map(
    ([status, count]) => ({ status: mapBookingStatus(status), count }),
  );
  const maxBookingCount = Math.max(...bookingStatusRows.map((item) => item.count), 1);

  const getToolbar = () => (
    <TableToolbar
      query={query}
      onQueryChange={setQuery}
      filter={filter}
      onFilterChange={setFilter}
      options={FILTERS[section]}
    />
  );

  if (loading) {
    return <div className="page-section" role="status">Loading admin dashboard...</div>;
  }
  if (loadError) {
    return (
      <div className="page-section">
        <p className="ad-error" role="alert">{loadError}</p>
        <Button
          variant="primary"
          onClick={() => {
            setLoading(true);
            loadAdminData();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className={`page-section ad-page ${previewMode ? 'ad-page--preview' : ''}`}>
      <header className="ad-header">
        <div>
          <p className="ad-eyebrow">CARECIRCLE · PLATFORM OPERATIONS</p>
          <h1 className="page-header__title">Admin dashboard</h1>
          <p className="page-header__subtitle">
            Manage members, care quality, and platform activity in one place.
          </p>
        </div>
        <Badge variant={previewMode ? 'warning' : 'success'} dot>
          {previewMode ? 'Local preview · no backend' : 'Live platform data'}
        </Badge>
      </header>

      <section className="ad-analytics" aria-label="Platform analytics">
        <div className="ad-analytics__heading">
          <div>
            <h2>Platform analytics</h2>
            <p>Current platform activity and account health.</p>
          </div>
          <span className="ad-period">Current snapshot</span>
        </div>
        <div className="ad-metrics">
          <article className="ad-metric">
            <span className="ad-metric__icon ad-metric__icon--teal"><Users size={18} /></span>
            <div><span>Active students</span><strong>{activeStudents}</strong><small>of {dashboardStats.students.total} registered</small></div>
          </article>
          <article className="ad-metric">
            <span className="ad-metric__icon ad-metric__icon--blue"><ShieldCheck size={18} /></span>
            <div><span>Verified caretakers</span><strong>{verifiedCaretakers}</strong><small>of {dashboardStats.caretakers.total} registered</small></div>
          </article>
          <article className="ad-metric">
            <span className="ad-metric__icon ad-metric__icon--green"><CalendarCheck size={18} /></span>
            <div><span>Total bookings</span><strong>{totalBookings}</strong><small>{dashboardStats.bookings.byStatus.PENDING || 0} pending requests</small></div>
          </article>
          <article className="ad-metric">
            <span className="ad-metric__icon ad-metric__icon--amber"><AlertTriangle size={18} /></span>
            <div><span>Needs attention</span><strong>{openComplaints}</strong><small>Open complaints</small></div>
          </article>
        </div>
        <div className="ad-activity">
          <div className="ad-activity__label">
            <div><h3>Booking status overview</h3><span>Current booking totals by status</span></div>
            <div className="ad-legend"><span><i className="ad-legend__bookings" /> Bookings</span></div>
          </div>
          <div className="ad-chart" role="img" aria-label="Booking totals by status">
            {bookingStatusRows.map((item) => (
              <div className="ad-chart__month" key={item.status}>
                <div className="ad-chart__bars">
                  <span className="ad-chart__bar ad-chart__bar--bookings" style={{ height: `${item.count / maxBookingCount * 100}%` }} title={`${item.count} ${item.status.toLowerCase()} bookings`} />
                </div>
                <span>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav className="ad-section-nav" aria-label="Admin management sections">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={`ad-section-tab ${section === id ? 'ad-section-tab--active' : ''}`}
            aria-pressed={section === id}
            onClick={() => selectSection(id)}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
            {id === 'complaints' && openComplaints > 0 && (
              <span className="ad-section-tab__count">{openComplaints}</span>
            )}
          </button>
        ))}
      </nav>

      <Card
        title={{
          students: 'Student management',
          caretakers: 'Caretaker verification',
          bookings: 'Booking management',
          complaints: 'Complaints',
          reviews: 'Review moderation',
        }[section]}
        subtitle={{
          students: 'Review accounts and suspend or restore access.',
          caretakers: 'Review submitted credentials and verification progress.',
          bookings: 'Monitor care plans, booking amounts, and current status.',
          complaints: 'Triage reports and track resolution progress.',
          reviews: 'Moderate public feedback and reported reviews.',
        }[section]}
        className="ad-management-card"
      >
        {actionError && <p className="ad-error" role="alert">{actionError}</p>}
        {getToolbar()}
        {filteredRecords.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No matching records"
            description="Try another search term or status filter."
          />
        ) : (
          <>
            {section === 'students' && (
              <TableFrame headers={['Student', 'Joined', 'Bookings', 'Status', 'Account action']}>
                {filteredRecords.map((student) => (
                  <tr key={student.id}>
                    <td><div className="ad-person"><Avatar name={student.name} size="sm" tone="teal" /><span><strong>{student.name}</strong><small>{student.email}</small></span></div></td>
                    <td>{student.joined}</td>
                    <td>{student.bookings}</td>
                    <td><StatusBadge status={student.status} /></td>
                    <td>
                      <Button
                        variant={student.status === 'Active' ? 'secondary' : 'soft'}
                        size="sm"
                        icon={student.status === 'Active' ? UserRoundX : Check}
                        disabled={updatingId === student.id}
                        onClick={() => suspendStudent(student)}
                      >
                        {student.status === 'Active' ? 'Suspend' : 'Restore'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </TableFrame>
            )}

            {section === 'caretakers' && (
              <TableFrame headers={['Caretaker', 'Location', 'Experience', 'Documents', 'Status', 'Review action']}>
                {filteredRecords.map((caretaker) => (
                  <tr key={caretaker.id}>
                    <td><div className="ad-person"><Avatar name={caretaker.name} size="sm" tone="blue" /><strong>{caretaker.name}</strong></div></td>
                    <td>{caretaker.city}</td>
                    <td>{caretaker.experience}</td>
                    <td>
                      {caretaker.documents.length === 0 ? (
                        <span className="ad-muted-action">No documents submitted</span>
                      ) : caretaker.documents.map((document) => (
                        <div className="ad-document" key={document.id}>
                          <span className="ad-checks">
                            {document.type.replaceAll('_', ' ')}
                          </span>
                          <small className="ad-subtext">{document.originalFileName}</small>
                          <StatusBadge status={mapVerificationStatus(document.status)} />
                          <div className="ad-actions">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Download}
                              onClick={() => downloadDocument(document)}
                            >
                              View
                            </Button>
                            {document.status !== 'VERIFIED' && (
                              <Button
                                variant="soft"
                                size="sm"
                                disabled={updatingId === document.id}
                                onClick={() => setDocumentStatus(caretaker, document, 'Verified')}
                              >
                                Verify
                              </Button>
                            )}
                            {document.status !== 'REJECTED' && (
                              <Button
                                variant="secondary"
                                size="sm"
                                disabled={updatingId === document.id}
                                onClick={() => setDocumentStatus(caretaker, document, 'Rejected')}
                              >
                                Reject
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                      <small className="ad-subtext">Submitted {caretaker.submitted}</small>
                    </td>
                    <td><StatusBadge status={caretaker.status} /></td>
                    <td>
                      {caretaker.status !== 'Verified' ? (
                        <div className="ad-actions">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Check}
                            disabled={updatingId === caretaker.id}
                            onClick={() => setCaretakerStatus(caretaker, 'Verified')}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={X}
                            disabled={updatingId === caretaker.id}
                            onClick={() => setCaretakerStatus(caretaker, 'Needs info')}
                          >
                            Request info
                          </Button>
                        </div>
                      ) : (
                        <span className="ad-muted-action">Verification complete</span>
                      )}
                    </td>
                  </tr>
                ))}
              </TableFrame>
            )}

            {section === 'bookings' && (
              <TableFrame headers={['Booking', 'Student', 'Caretaker', 'Requested', 'Est. amount', 'Status', 'Action']}>
                {filteredRecords.map((booking) => (
                  <tr key={booking.id}>
                    <td><strong className="ad-id">{booking.id}</strong><small className="ad-subtext">{booking.plan}</small></td>
                    <td>{booking.student}</td>
                    <td>{booking.caretaker}</td>
                    <td>{booking.date}</td>
                    <td>{formatCurrency(booking.amount)}</td>
                    <td><StatusBadge status={booking.status} /></td>
                    <td>
                      {['Pending', 'Accepted'].includes(booking.status) ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={updatingId === booking.id}
                          onClick={() => cancelBooking(booking)}
                        >
                          Cancel
                        </Button>
                      ) : <span className="ad-muted-action">—</span>}
                    </td>
                  </tr>
                ))}
              </TableFrame>
            )}

            {section === 'complaints' && (
              <TableFrame headers={['Case', 'Reported by', 'Issue', 'Filed', 'Priority', 'Status', 'Action']}>
                {filteredRecords.map((complaint) => (
                  <tr key={complaint.id}>
                    <td><strong className="ad-id">{complaint.id}</strong></td>
                    <td>{complaint.reporter}</td>
                    <td>{complaint.subject}</td>
                    <td>{complaint.filed}</td>
                    <td><StatusBadge status={complaint.priority} /></td>
                    <td><StatusBadge status={complaint.status} /></td>
                    <td>
                      {!['Open', 'In review'].includes(complaint.status) ? (
                        <span className="ad-muted-action">Closed</span>
                      ) : (
                        <Button
                          variant={complaint.status === 'Open' ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={updatingId === complaint.id}
                          onClick={() => updateComplaintStatus(
                            complaint,
                            complaint.status === 'Open' ? 'In review' : 'Resolved',
                          )}
                        >
                          {complaint.status === 'Open' ? 'Review' : 'Resolve'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </TableFrame>
            )}

            {section === 'reviews' && (
              <TableFrame headers={['Review', 'Student', 'Caretaker', 'Rating', 'Date', 'Status', 'Moderation']}>
                {filteredRecords.map((review) => (
                  <tr key={review.id}>
                    <td className="ad-review-text">{review.text}</td>
                    <td>{review.student}</td>
                    <td>{review.caretaker}</td>
                    <td><span className="ad-rating"><Star size={14} /> {review.rating}.0</span></td>
                    <td>{review.date}</td>
                    <td><StatusBadge status={review.status} /></td>
                    <td>
                      <Button
                        variant={review.status === 'Published' ? 'secondary' : 'soft'}
                        size="sm"
                        disabled={updatingId === review.id}
                        onClick={() => toggleReviewVisibility(review)}
                      >
                        {review.status === 'Published' ? 'Flag review' : 'Restore'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </TableFrame>
            )}
            <p className="ad-table-footer">
              Showing {filteredRecords.length} of {records.length} records
            </p>
          </>
        )}
      </Card>
      <p className="ad-disclaimer">
        <CheckCircle2 size={14} aria-hidden="true" />
        {previewMode
          ? 'Preview records and actions are local only and are not saved to a backend.'
          : 'Booking amounts are estimates only; no payments are processed in this dashboard.'}
      </p>
    </div>
  );
}
