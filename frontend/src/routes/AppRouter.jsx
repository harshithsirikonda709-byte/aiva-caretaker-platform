import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components';
import { CaregiversPage } from '../pages/CaregiversPage';
import { CareLogsPage } from '../pages/CareLogsPage';
import { CareRecipientsPage } from '../pages/CareRecipientsPage';
import { CaretakerProfilePage } from '../pages/CaretakerProfilePage';
import { CaretakerPackageSelectionPage } from '../pages/CaretakerPackageSelectionPage';
import { CaretakerRegisterPage } from '../pages/CaretakerRegisterPage';
import { BookingRequestsPage } from '../pages/BookingRequestsPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ExploreCaretakersPage } from '../pages/ExploreCaretakersPage';
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { MedicationsPage } from '../pages/MedicationsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SchedulePage } from '../pages/SchedulePage';
import { SettingsPage } from '../pages/SettingsPage';
import { StudentDashboardPage } from '../pages/StudentDashboardPage';
import { StudentRegisterPage } from '../pages/StudentRegisterPage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing & authentication pages */}
        <Route index element={<LandingPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register/student" element={<StudentRegisterPage />} />
        <Route path="register/caretaker" element={<CaretakerRegisterPage />} />
        <Route
          path="admin-preview"
          element={
            import.meta.env.DEV ? (
              <AdminDashboardPage previewMode />
            ) : (
              <NotFoundPage />
            )
          }
        />

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="admin" element={<AppLayout />}>
            <Route index element={<AdminDashboardPage />} />
          </Route>
        </Route>

        {/* Student Dashboard & Directory */}
        <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route path="student-dashboard" element={<AppLayout />}>
            <Route index element={<StudentDashboardPage />} />
          </Route>

          <Route path="explore-caretakers" element={<AppLayout />}>
            <Route index element={<ExploreCaretakersPage />} />
            <Route path=":caretakerId" element={<CaretakerProfilePage />} />
            <Route
              path=":caretakerId/packages"
              element={<CaretakerPackageSelectionPage />}
            />
          </Route>
        </Route>

        {/* CareCircle Coordinator / Caretaker Dashboard shell */}
        <Route element={<ProtectedRoute allowedRoles={['CARETAKER']} />}>
          <Route path="dashboard" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="care-recipients" element={<CareRecipientsPage />} />
            <Route path="caregivers" element={<CaregiversPage />} />
            <Route path="booking-requests" element={<BookingRequestsPage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="medications" element={<MedicationsPage />} />
            <Route path="care-logs" element={<CareLogsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
