import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { PageContainer } from '../components/layout/AppLayout';

export default function NotFound() {
  return (
    <PageContainer>
      <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-50 text-forest">
          <Compass className="h-8 w-8" />
        </span>
        <p className="eyebrow mt-6">Error 404</p>
        <h1 className="display mt-3 text-[40px] sm:text-6xl">This street isn&apos;t on our map.</h1>
        <p className="mt-3 max-w-md text-muted">The page you were looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn-secondary"><Home className="h-4 w-4" /> Home</Link>
          <Link to="/dashboard" className="btn-primary"><Compass className="h-4 w-4" /> Explore neighbourhoods</Link>
        </div>
      </div>
    </PageContainer>
  );
}
