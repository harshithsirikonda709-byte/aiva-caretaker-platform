import { CareProvider } from './context/CareContext';
import { AuthProvider } from './context/AuthContext';
import { AppRouter } from './routes/AppRouter';

export default function App() {
  return (
    <AuthProvider>
      <CareProvider>
        <AppRouter />
      </CareProvider>
    </AuthProvider>
  );
}
