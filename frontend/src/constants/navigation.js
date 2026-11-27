import {
  CalendarClock,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  Pill,
  Settings,
  Users,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    description: 'Daily care summary and team activity',
  },
  {
    id: 'recipients',
    label: 'Care Recipients',
    path: '/care-recipients',
    icon: HeartHandshake,
    description: 'Profiles, health notes, and emergency contacts',
  },
  {
    id: 'caregivers',
    label: 'Care Circle Team',
    path: '/caregivers',
    icon: Users,
    description: 'Family members, nurses, and aides',
  },
  {
    id: 'schedule',
    label: 'Shifts & Schedule',
    path: '/schedule',
    icon: CalendarClock,
    description: 'Coverage calendar and upcoming visits',
  },
  {
    id: 'medications',
    label: 'Medications',
    path: '/medications',
    icon: Pill,
    description: 'Prescriptions, dosages, and reminders',
  },
  {
    id: 'logs',
    label: 'Care Logs',
    path: '/care-logs',
    icon: ClipboardList,
    description: 'Vitals, meals, mood, and handoff notes',
  },
];

export const SECONDARY_NAV_ITEMS = [
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    description: 'Circle preferences and notifications',
  },
];
