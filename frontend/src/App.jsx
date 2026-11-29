import { CareProvider } from './context/CareContext';
import { AppRouter } from './routes/AppRouter';

export default function App() {
  return (
    <CareProvider>
      <AppRouter />
    </CareProvider>
  );
}
