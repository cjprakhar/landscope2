import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../common/ui';

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking your session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

export function AdminRoute() {
  const { isAdmin, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!isAdmin) {
    return (
      <div className="page py-16">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-bg text-danger">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="display mt-5 text-3xl">Admin access required.</h1>
          <p className="mt-2 text-sm text-muted">Your account does not have permission to view this page.</p>
          <Link to="/dashboard" className="btn-primary mt-6">Back to Explore</Link>
        </div>
      </div>
    );
  }
  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
