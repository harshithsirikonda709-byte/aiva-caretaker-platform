import { ArrowLeft, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, EmptyState } from '../components';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="page-section">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The CareCircle route you requested does not exist or has moved."
        action={
          <Button variant="primary" icon={ArrowLeft} onClick={() => navigate('/')}>
            Back to Overview
          </Button>
        }
      />
    </div>
  );
}
