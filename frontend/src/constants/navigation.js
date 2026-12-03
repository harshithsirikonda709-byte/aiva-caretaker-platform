import {
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Pill,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  {
    id: 'student-dashboard',
    label: 'Student Dashboard',
    path: '/student-dashboard',
    icon: GraduationCap,
    description: 'Bookings, recommended caretakers, and quick actions',
  },
  {
    id: 'explore-caretakers',
    label: 'Explore Caretakers',
    path: '/explore-caretakers',
    icon: Search,
    description: 'Browse verified companions by city, language, and budget',
  },
  {
    id: 'dashboard',
    label: 'Caretaker Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    description: 'Students, bookings, availability, and reviews',
  },
  {
    id: 'recipients',
    label: 'Care Recipients',
    path: '/dashboard/care-recipients',
    icon: HeartHandshake,
    description: 'Profiles, health notes, and emergency contacts',
  },
  {
    id: 'caregivers',
    label: 'Care Circle Team',
    path: '/dashboard/caregivers',
    icon: Users,
    description: 'Family members, nurses, and aides',
  },
  {
    id: 'booking-requests',
    label: 'Booking Requests',
    path: '/dashboard/booking-requests',
    icon: ClipboardCheck,
    description: 'Review and respond to package booking requests',
  },
  {
    id: 'schedule',
    label: 'Shifts & Schedule',
    path: '/dashboard/schedule',
    icon: CalendarClock,
    description: 'Coverage calendar and upcoming visits',
  },
  {
    id: 'medications',
    label: 'Medications',
    path: '/dashboard/medications',
    icon: Pill,
    description: 'Prescriptions, dosages, and reminders',
  },
  {
    id: 'logs',
    label: 'Care Logs',
    path: '/dashboard/care-logs',
    icon: ClipboardList,
    description: 'Vitals, meals, mood, and handoff notes',
  },
];

export const SECONDARY_NAV_ITEMS = [
  {
    id: 'admin',
    label: 'Admin Dashboard',
    path: '/admin',
    icon: ShieldCheck,
    description: 'Platform analytics, member management, and moderation',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/dashboard/settings',
    icon: Settings,
    description: 'Circle preferences and notifications',
  },
];
