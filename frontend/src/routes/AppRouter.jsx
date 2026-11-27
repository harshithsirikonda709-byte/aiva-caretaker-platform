import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components';
import { CaregiversPage } from '../pages/CaregiversPage';
import { CareLogsPage } from '../pages/CareLogsPage';
import { CareRecipientsPage } from '../pages/CareRecipientsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { MedicationsPage } from '../pages/MedicationsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SchedulePage } from '../pages/SchedulePage';
import { SettingsPage } from '../pages/SettingsPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="care-recipients" element={<CareRecipientsPage />} />
          <Route path="caregivers" element={<CaregiversPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="medications" element={<MedicationsPage />} />
          <Route path="care-logs" element={<CareLogsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
